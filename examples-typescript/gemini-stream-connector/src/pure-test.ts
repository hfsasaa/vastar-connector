// pure-test.ts
async function runPureLoadTest(concurrency: number) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("❌ Error: GEMINI_API_KEY tidak ditemukan!");
        return;
    }

    // Menggunakan gemini-1.5-flash (sesuaikan dengan model stabil yang tersedia)
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    console.log(`🌐 Memulai Pure TS Load Test (Konkurensi: ${concurrency})...`);
    
    const start = Date.now();
    let finished = 0;

    const tasks = Array.from({ length: concurrency }).map(async () => {
        const reqStart = Date.now(); // Catat waktu per request
        try {
            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    contents: [{ parts: [{ text: "Hi" }] }] 
                })
            });

            finished++;
            process.stdout.write(`\r🚀 Progres: ${finished}/${concurrency} selesai...`);

            // Optimasi: Langsung return status tanpa menunggu parsing body yang berat
            return res.ok;
        } catch (err) {
            finished++;
            return false;
        }
    });

    const results = await Promise.all(tasks);
    const end = Date.now();
    const totalTime = end - start;
    const successCount = results.filter(r => r).length;

    console.log("\n\n" + "═".repeat(45));
    console.log("📊 HASIL PENGUJIAN: PURE TYPESCRIPT");
    console.log("═".repeat(45));
    console.log(`- Total Request  : ${concurrency}`);
    console.log(`- Berhasil (2xx) : ${successCount}`);
    console.log(`- Gagal/Error    : ${concurrency - successCount}`);
    console.log(`- Total Waktu    : ${totalTime} ms`);
    console.log(`- Rata-rata      : ${(totalTime / concurrency).toFixed(2)} ms/req`);
    console.log("═".repeat(45));
}

const iterations = parseInt(process.argv[2]) || 10;
runPureLoadTest(iterations);