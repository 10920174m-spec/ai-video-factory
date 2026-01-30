import './env';
import { supabase } from '@/lib/supabase';
import { processJob } from './processor';

// Poll interval in ms
const POLLING_INTERVAL = 3000;

async function poll() {
    console.log('[Worker] Checking for pending jobs...');

    const { data: jobs, error } = await supabase
        .from('rendering_jobs')
        .select('*')
        .eq('status', 'pending')
        .limit(1); // Process one at a time

    if (error) {
        console.error('[Worker] Error fetching jobs:', error);
        return;
    }

    if (jobs && jobs.length > 0) {
        const job = jobs[0];
        console.log(`[Worker] Picking up job ${job.id}`);

        // Lock the job
        const { error: updateError } = await supabase
            .from('rendering_jobs')
            .update({ status: 'rendering', updated_at: new Date().toISOString() })
            .eq('id', job.id);

        if (updateError) {
            console.error('[Worker] Failed to lock job:', updateError);
            return;
        }

        // Process
        await processJob(job);
    }
}

async function main() {
    console.log('[Worker] Service started.');

    // Keep alive
    while (true) {
        await poll();
        await new Promise(resolve => setTimeout(resolve, POLLING_INTERVAL));
    }
}

main().catch(console.error);
