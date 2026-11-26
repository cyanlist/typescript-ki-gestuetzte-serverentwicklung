import { access, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { generate } from 'selfsigned';
import process from 'node:process';

const tlsDir = new URL('../src/config/tls/', import.meta.url);
const keyFile = new URL('key.pem', tlsDir);
const certFile = new URL('certificate.crt', tlsDir);
const VALIDITY_YEARS = 2;
const KEY_SIZE = 4096;

const exists = async (file: Readonly<URL>) => {
    try {
        await access(file);

        return true;
    } catch {
        return false;
    }
};

const force = process.argv.includes('--force');

if (!force && (await exists(keyFile)) && (await exists(certFile))) {
    console.log('TLS key and certificate already exist, use "pnpm cert --force" to replace them.');
    process.exit(0);
}

const notBeforeDate = new Date();
const notAfterDate = new Date(notBeforeDate);

notAfterDate.setFullYear(notAfterDate.getFullYear() + VALIDITY_YEARS);

const { private: key, cert } = await generate([{ name: 'commonName', value: 'localhost' }], {
    keySize: KEY_SIZE,
    algorithm: 'sha256',
    notBeforeDate,
    notAfterDate,
    extensions: [
        { name: 'basicConstraints', cA: false },
        { name: 'extKeyUsage', serverAuth: true },
        {
            name: 'subjectAltName',
            altNames: [
                { type: 2, value: 'localhost' },
                { type: 7, ip: '127.0.0.1' },
                { type: 7, ip: '::1' },
            ],
        },
    ],
});

await mkdir(tlsDir, { recursive: true });

await writeFile(keyFile, key);

await writeFile(certFile, cert);

console.log(`Created ${fileURLToPath(keyFile)} and ${fileURLToPath(certFile)}`);
