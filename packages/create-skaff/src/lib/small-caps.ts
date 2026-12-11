const capitals = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";

export const smallCaps = (value: string) =>
  value.toLowerCase().replace(/[a-z]/g, (letter) => capitals[letter.charCodeAt(0) - 97]);
