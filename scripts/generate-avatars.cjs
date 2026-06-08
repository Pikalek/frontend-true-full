const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function makePng(r, g, b) {
  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(1, 0);
  ihdr.writeUInt32BE(1, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const idat = zlib.deflateSync(Buffer.from([0, r, g, b, 0]));
  return Buffer.concat([png, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

const dest = path.join(process.cwd(), 'public', 'assets');
fs.mkdirSync(dest, { recursive: true });
const colors = [
  { name: 'avatar1', rgb: [29, 78, 216] },
  { name: 'avatar2', rgb: [16, 185, 129] },
  { name: 'avatar3', rgb: [234, 179, 8] },
  { name: 'avatar4', rgb: [236, 72, 153] },
  { name: 'avatar5', rgb: [107, 33, 168] },
];

colors.forEach(({ name, rgb }) => {
  const file = path.join(dest, `${name}.png`);
  fs.writeFileSync(file, makePng(rgb[0], rgb[1], rgb[2]));
});

console.log('created avatars');
