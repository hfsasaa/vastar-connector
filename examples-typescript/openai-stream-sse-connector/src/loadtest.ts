import { RuntimeClient, HTTPResponseHelper } from '../../../sdk-typescript/dist';
import * as fs from 'fs';
import * as yaml from 'yaml';

async function runOpenAILoadTest(concurrency: number) {
    const fileContent = fs.readFileSync('config.yaml', 'utf-8');
    const config = yaml.parse(fileContent);
    
    const client = new RuntimeClient({
        tenantId: config.runtime.tenant_id,
        workspaceId: config.runtime.workspace_id,
        timeoutMs: config.runtime.timeout_ms,
    });

    try {
        await client.connect();
        // Paksa ke localhost LiteLLM
        const baseUrl = "http://localhost:4000"; 
        
        console.log(`🚀 Memulai Load Test OpenAI Simulator`);
        console.log(`🔗 Target URL: ${baseUrl}/v1/chat/completions`);
        console.log(`🔥 Konkurensi: ${concurrency} request serentak\n`);

        const startTime = Date.now();

        const tasks = Array.from({ length: concurrency }).map(async () => {
            try {
                const response = await client.executeHTTP({
                    method: 'POST',
                    url: `${baseUrl}/v1/chat/completions`,
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer any-key' // Header wajib untuk LiteLLM
                    },
                    // Di dalam loadtest.ts bagian body JSON.stringify
                body: JSON.stringify({
                    model: "echo", // Samakan dengan parameter --model saat menjalankan litellm
                    messages: [{ role: "user", content: "hi" }],
                    stream: false 
                })
                });
                
                // Cek apakah statusnya 200
                return HTTPResponseHelper.is2xx(response) ? 1 : 0;
            } catch (err) {
                return 0;
            }
        });

        const results: number[] = await Promise.all(tasks);
        const endTime = Date.now();
        
        const durationSec = (endTime - startTime) / 1000;
        const successCount = results.filter((r: number) => r === 1).length;
        const throughput = successCount / durationSec;

        console.log("═".repeat(45));
        console.log("📊 HASIL LOAD TEST (LOCAL SIMULATOR)");
        console.log("═".repeat(45));
        console.log(`- Total Request  : ${concurrency}`);
        console.log(`- Berhasil (2xx) : ${successCount}`);
        console.log(`- Waktu Eksekusi : ${durationSec.toFixed(2)} detik`);
        console.log(`- Throughput     : ${throughput.toFixed(2)} req/sec`);
        console.log("═".repeat(45));

    } catch (e) {
        console.error("❌ Critical Error:", e);
    } finally {
        await client.close();
    }
}

const iterations = parseInt(process.argv[2]) || 10;
runOpenAILoadTest(iterations);