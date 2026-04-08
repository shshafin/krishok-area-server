/* eslint-disable no-console */
import cron from 'node-cron';
import fs from 'fs';
import path from 'path';
import { Post } from '../modules/Post/post.model';
import { BazarDor } from '../modules/BazarDor/bazar.model';
import { BizBazar } from '../modules/BizBazar/bizbazar.model';

// ✅ Fix: duplicate run ঠেকাতে initialized check
let initialized = false;

// ✅ Helper: uploads folder থেকে file delete করবে
const deleteFileFromUploads = (fileUrl: string) => {
  if (!fileUrl || typeof fileUrl !== 'string') return;

  // /uploads/filename.jpg → uploads/filename.jpg
  const relativePath = fileUrl.startsWith('/') ? fileUrl.slice(1) : fileUrl;
  const absolutePath = path.join(process.cwd(), relativePath);

  try {
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
      console.log(`[Cron] Deleted file: ${absolutePath}`);
    }
  } catch (fileErr) {
    console.error(`[Cron] Failed to delete file: ${absolutePath}`, fileErr);
  }
};

export const startCronJobs = () => {
  if (initialized) return;
  initialized = true;

  // ✅ প্রতিদিন রাত ১২:০০ টায় চলবে (Asia/Dhaka timezone)
  cron.schedule(
    '0 0 * * *',
    async () => {
      console.log('[Cron] Running: Delete posts, bazar dor, and biz bazar older than 7 days');

      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

      try {
        // ========== 1. Delete old Posts ==========
        const oldPosts = await Post.find({ createdAt: { $lt: sevenDaysAgo } });
        let postDeletedCount = 0;
        let fileDeletedCount = 0;

        for (const post of oldPosts) {
          // images + videos একসাথে handle
          const allFiles = [...(post.images || []), ...(post.videos || [])];
          for (const fileUrl of allFiles) {
            deleteFileFromUploads(fileUrl);
            fileDeletedCount++;
          }
          await Post.findByIdAndDelete(post._id);
          postDeletedCount++;
        }

        console.log(
          `[Cron] Posts — ${postDeletedCount} deleted, ${fileDeletedCount} files removed`,
        );

        // ========== 2. Delete old BazarDor ==========
        const oldBazarDors = await BazarDor.find({
          createdAt: { $lt: sevenDaysAgo },
        });
        let bazarDorDeletedCount = 0;

        for (const bazarDor of oldBazarDors) {
          if (bazarDor.image) {
            deleteFileFromUploads(bazarDor.image);
          }
          await BazarDor.findByIdAndDelete(bazarDor._id);
          bazarDorDeletedCount++;
        }

        console.log(`[Cron] BazarDor — ${bazarDorDeletedCount} deleted`);

        // ========== 3. Delete old BizBazar ==========
        const oldBizBazars = await BizBazar.find({
          createdAt: { $lt: sevenDaysAgo },
        });
        let bizBazarDeletedCount = 0;

        for (const bizBazar of oldBizBazars) {
          if (bizBazar.image) {
            deleteFileFromUploads(bizBazar.image);
          }
          await BizBazar.findByIdAndDelete(bizBazar._id);
          bizBazarDeletedCount++;
        }

        console.log(`[Cron] BizBazar — ${bizBazarDeletedCount} deleted`);

        console.log('[Cron] ✅ Daily cleanup completed successfully');
      } catch (error) {
        console.error('[Cron] ❌ Error during cleanup:', error);
      }
    },
    {
      timezone: 'Asia/Dhaka',
    },
  );

  console.log('[Cron] ✅ Scheduled: daily cleanup at midnight (Asia/Dhaka)');
};
