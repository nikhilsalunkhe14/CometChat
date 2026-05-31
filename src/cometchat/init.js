import { CometChat } from "@cometchat/chat-sdk-javascript";

export async function initCometChat(appId, region) {
  if (!appId) throw new Error('Missing CometChat APP_ID');

  const appSetting = new CometChat.AppSettingsBuilder()
    .subscribePresenceForAllUsers()
    .setRegion(region || 'us')
    .build();

  try {
    await CometChat.init(appId, appSetting);
    console.log('CometChat initialized');
    return CometChat;
  } catch (err) {
    console.error('CometChat init failed', err);
    throw err;
  }
}
