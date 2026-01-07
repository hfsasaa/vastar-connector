import { RuntimeClient, HTTPResponseHelper } from '../../../sdk-typescript/dist';

async function runVastarLoadTest(concurrency: number) {
    const client = new RuntimeClient({ tenantId: 'gemini-connector' });
    
    try {
        await client.connect();
        console.log(`🚀 Memulai Load Test Vastar (Konkurensi: ${concurrency})...`);

        const start = Date.now();
        
        // src/index.ts
const tasks = Array.from({ length: concurrency }).map(async () => {
    const requestStart = Date.now();
    try {
        const response = await client.executeHTTP({
            method: 'POST',
            url: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`,
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': process.env.GEMINI_API_KEY!
            },
            body: JSON.stringify({
                contents: [{ parts: [{ text: "Hi" }] }] 
            })
        });
        
        const latency = Date.now() - requestStart;
        return { success: HTTPResponseHelper.is2xx(response), latency };
    } catch (err) {
        return { success: false, latency: 0 };
    }
});

        const results = await Promise.all(tasks);
        const end = Date.now();
        const totalTime = end - start;
        const successCount = results.filter(r => r).length;

        console.log("\n" + "═".repeat(45));
        console.log("📊 HASIL PENGUJIAN: VASTAR CONNECTOR");
        console.log("═".repeat(45));
        console.log(`- Total Request  : ${concurrency}`);
        console.log(`- Berhasil (2xx) : ${successCount}`);
        console.log(`- Gagal/Error    : ${concurrency - successCount}`);
        console.log(`- Total Waktu    : ${totalTime} ms`);
        console.log(`- Rata-rata      : ${(totalTime / concurrency).toFixed(2)} ms/req`);
        console.log("═".repeat(45));

    } catch (e) {
        console.error("❌ Error System:", e);
    } finally {
        await client.close();
    }
}

const iterations = parseInt(process.argv[2]) || 10;
runVastarLoadTest(iterations);