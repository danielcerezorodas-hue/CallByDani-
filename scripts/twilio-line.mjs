// Lee o cambia a dónde manda Twilio las llamadas de un número (el webhook "A call comes in").
// Sirve para las pruebas con túnel: apuntar el número al túnel y luego restaurarlo.
//
// Uso:
//   node --env-file=.env.local scripts/twilio-line.mjs get [número]
//   node --env-file=.env.local scripts/twilio-line.mjs set <url> [número]
//
// Número por defecto: la línea de CallByDani (+18556846989).
// "set" imprime la URL anterior para poder restaurarla.
import twilio from "twilio";

const [cmd, ...rest] = process.argv.slice(2);
const sid = process.env.TWILIO_ACCOUNT_SID;
const token = process.env.TWILIO_AUTH_TOKEN;
if (!sid || !token) {
  console.error("Falta TWILIO_ACCOUNT_SID o TWILIO_AUTH_TOKEN en .env.local");
  process.exit(1);
}
if (cmd !== "get" && cmd !== "set") {
  console.error("Uso: twilio-line.mjs get [número] | set <url> [número]");
  process.exit(1);
}

const url = cmd === "set" ? rest[0] : null;
const number = (cmd === "set" ? rest[1] : rest[0]) || "+18556846989";
if (cmd === "set" && !/^https:\/\/\S+$/.test(url || "")) {
  console.error("La URL debe empezar con https://");
  process.exit(1);
}

const client = twilio(sid, token);
const [line] = await client.incomingPhoneNumbers.list({ phoneNumber: number, limit: 1 });
if (!line) {
  console.error(`No encontré el número ${number} en esta cuenta de Twilio`);
  process.exit(1);
}

console.log(`Número:        ${line.phoneNumber}`);
console.log(`URL actual:    ${line.voiceUrl} (${line.voiceMethod})`);
if (cmd === "set") {
  const updated = await client.incomingPhoneNumbers(line.sid).update({ voiceUrl: url, voiceMethod: "POST" });
  console.log(`URL nueva:     ${updated.voiceUrl} (${updated.voiceMethod})`);
}
