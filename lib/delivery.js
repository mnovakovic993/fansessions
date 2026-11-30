import { db } from './supabase';
import { accessTokenFor, apiRequest } from './fanvue';
import { KINDS } from './offers';

// Can this fan receive a message from the creator? Asked before the fan pays.
// Returns 'ok', 'not_contactable' or 'unknown' (the check itself failed; we let the order through).
export async function fanContactability(creator, fanUuid) {
  try {
    const token = await accessTokenFor(creator);
    const insights = await apiRequest('GET', `/insights/fans/${fanUuid}`, token);
    return insights?.status === 'not_contactable' ? 'not_contactable' : 'ok';
  } catch (e) {
    console.warn('contactability check failed', e.status, e.data);
    return 'unknown';
  }
}

// Step 1: open an upload in the creator's own Fanvue vault and sign every part.
// The browser then sends the parts straight to storage, so large videos never pass through our server.
export async function startUpload(creator, order, { filename, sizeBytes }) {
  const kind = KINDS[order.kind];
  const token = await accessTokenFor(creator);
  const day = new Date().toISOString().slice(0, 10);
  const session = await apiRequest('POST', '/media/uploads', token, {
    name: `Made For You · ${order.recipient_name} · ${day}`.slice(0, 255),
    filename: String(filename || `request.${order.kind}`).slice(0, 255),
    mediaType: kind.mediaType,
    sizeBytes,
  });
  const totalParts = session.totalParts || Math.ceil(sizeBytes / session.partSize);
  const signed = await apiRequest(
    'GET',
    `/media/uploads/${encodeURIComponent(session.uploadId)}/parts/urls?from=1&to=${totalParts}`,
    token
  );
  await db()
    .from('orders')
    .update({ upload_id: session.uploadId, media_uuid: session.mediaUuid, delivery_state: 'uploading', delivery_error: null })
    .eq('id', order.id);
  return { uploadId: session.uploadId, partSize: signed.partSize || session.partSize, parts: signed.parts };
}

// Step 2: the browser has sent every part; ask Fanvue to assemble the file. Moderation and transcoding start here.
export async function completeUpload(creator, order, parts) {
  const token = await accessTokenFor(creator);
  await apiRequest('PATCH', `/media/uploads/${encodeURIComponent(order.upload_id)}`, token, {
    parts: parts.map((p) => ({ PartNumber: p.partNumber, ETag: p.etag })),
  });
  await db().from('orders').update({ delivery_state: 'processing' }).eq('id', order.id);
}

function deliveryText(order, creator, note) {
  const label = KINDS[order.kind].short;
  const from = creator.display_name || creator.handle || 'me';
  const base = note?.trim() || `Here's your personal ${label}, made for ${order.recipient_name}. Thank you for your request!`;
  return `${base}\n\n— ${from}`.slice(0, 5000);
}

// Step 3 (polled): once Fanvue has finished processing the file, send it to the fan in Fanvue messages.
// Returns { state: 'processing' | 'delivered' | 'failed', message? }.
export async function tryDeliver(creator, order, note) {
  const token = await accessTokenFor(creator);
  const media = await apiRequest('GET', `/media/${order.media_uuid}`, token);
  const status = media?.status ?? media?.data?.status;
  if (status === 'error') {
    const reason = media?.errorReason || media?.data?.errorReason || 'Fanvue could not process this file.';
    await db().from('orders').update({ delivery_state: 'failed', delivery_error: reason }).eq('id', order.id);
    return { state: 'failed', message: reason };
  }
  if (status !== 'ready') return { state: 'processing' };

  // Make sure a chat exists; if it already does, Fanvue may answer with an error we can ignore.
  try {
    await apiRequest('POST', '/chats', token, { userUuid: order.fan_uuid });
  } catch (e) {
    console.info('create chat', e.status, e.data?.message);
  }
  try {
    const sent = await apiRequest('POST', `/chats/${order.fan_uuid}/message`, token, {
      text: deliveryText(order, creator, note),
      mediaUuids: [order.media_uuid],
    });
    await db()
      .from('orders')
      .update({
        status: 'delivered',
        delivery_state: 'sent',
        delivery_error: null,
        message_uuid: sent?.messageUuid || null,
        delivered_at: new Date().toISOString(),
      })
      .eq('id', order.id);
    return { state: 'delivered' };
  } catch (e) {
    const message =
      e.status === 400
        ? `Fanvue would not deliver the message: ${e.data?.message || 'the fan cannot receive messages from you right now'}. The file is saved in your vault, so you can send it from Fanvue chat and mark the order as sent.`
        : 'Sending failed. Try again in a minute.';
    await db().from('orders').update({ delivery_state: 'failed', delivery_error: message }).eq('id', order.id);
    return { state: 'failed', message };
  }
}
