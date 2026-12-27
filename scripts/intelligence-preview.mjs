import { spawn, spawnSync } from "node:child_process";
import { X509Certificate } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { createServer, request } from "node:https";
import { networkInterfaces } from "node:os";

const port = 3185;
const loopback = "127.0.0.1";
const certPath = "certs/localhost.crt";
const keyPath = "certs/localhost.key";
if ((!existsSync(certPath) || !existsSync(keyPath)) && process.platform === "win32") {
  const generated = spawnSync("powershell", ["-NoProfile","-File","scripts/gen-cert.ps1"], { stdio:"inherit" });
  if (generated.status !== 0) process.exit(generated.status ?? 1);
}
const cert = readFileSync(certPath);
const key = readFileSync(keyPath);
const leaf = new X509Certificate(cert);
if (Date.parse(leaf.validTo) <= Date.now() || !leaf.checkIP(loopback)) {
  throw new Error("A valid local TLS certificate covering 127.0.0.1 is required.");
}
const addresses = Object.values(networkInterfaces()).flat()
  .filter(item => item?.family === "IPv4" && !item.internal)
  .map(item => item.address);
const lanHost = addresses.find(address => address === process.env.BUDI_CONNECT_PREVIEW_HOST && leaf.checkIP(address))
  ?? addresses.find(address => address.startsWith("192.168.") && leaf.checkIP(address));

// The phone preview serves the public contact card and its assets only.
// The normal portfolio, administrative routes and private media stay on loopback.
const contactFiles = new Set(["/connect", "/images/general/connect-portrait.webp", "/documents/cv.html"]);
const relay = createServer({ cert, key, minVersion:"TLSv1.2" },(incoming, response) => {
  const target = new URL("https://" + loopback + ":" + port + "/");
  const rawPath = incoming.url ?? "";
  const [path] = rawPath.split("?");
  const staticAsset = /^(?:\/_next\/static\/[a-z\d_./%~()[\]-]+\.(?:css|js|woff2|svg|png|webp)|\/icons\/[\w.-]+\.svg)$/i.test(path)
    && !/%(?:2e|2f|5c)|\.\./i.test(path);
  if (!["GET","HEAD"].includes(incoming.method) || (!contactFiles.has(path) && !staticAsset)) {
    response.writeHead(404).end();
    return;
  }
  const upstream = request(target, {
    ca:cert,
    path: rawPath,
    method: incoming.method,
    headers:{ "x-budi-contact-lan":"1" },
    timeout:30_000,
  }, result => {
    response.writeHead(result.statusCode ?? 502, result.headers);
    result.pipe(response);
  });
  upstream.on("error", () => {
    if (!response.headersSent) response.writeHead(502);
    response.end();
  });
  upstream.on("timeout", () => upstream.destroy());
  response.on("close", () => upstream.destroy());
  upstream.end();
});

const ready = lanHost && await new Promise(resolve => {
  relay.once("error", error => {
    console.warn("Contact card network preview unavailable:", error.message);
    resolve(false);
  });
  relay.listen(port,lanHost,() => resolve(true));
});

const child = spawn(process.execPath,["node_modules/next/dist/bin/next","dev","--hostname",loopback,"--port",String(port),
  "--experimental-https","--experimental-https-key",keyPath,"--experimental-https-cert",certPath],{
  stdio:"inherit", env:{
    ...process.env, BUDI_SOUND_ENABLED:"1", BUDI_MEMORY_PREVIEW:"1", BUDI_ASK_EMAIL_MODE:"test",
    FORCE_HTTPS:"1", PORT:String(port), BUDI_CONNECT_PREVIEW_ORIGIN:ready ? `https://${lanHost}:${port}` : "",
    NODE_EXTRA_CA_CERTS:process.env.NODE_EXTRA_CA_CERTS || certPath,
  },
});
child.on("exit",code=>{
  if (relay.listening) relay.close();
  process.exitCode=code??1;
});
