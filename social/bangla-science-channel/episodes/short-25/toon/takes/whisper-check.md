# Whisper check (Groq whisper-large-v3, language bn) of every cut line vs the script — all content words present, phonetic spelling only
- m1:  এই কালামে একটা ময়লা হোয়া একেছে, শাবান দিযা ঘোয়ি শাদি।
- b1:  কিন্তু মামা, বৃষ্টির পানে তো কালো না?
- m2:  তাইলে নিশ্চুই মেখে কো কালি ধাল সে।  (filler 'উমম' dropped by Whisper, audible in the take)
- t1:  মামা, মেখে কালি নিনেই?
- t2:  দাখো, শাদা রুমালের পেছনে টোচ, এক ভাজে যা ছক ছকে শাদা. এবার অনেক ভাজ করি...  (splice after "ভাঁজে" re-cut at 8.95 s so "ঝকঝকে" keeps its onset)
- b2:  আরে, একি সাদা রুমান, অথাছো এখন ধুশোর।
- t3:  মেখ হলো পানির অশন্খ ছট্ট ফোটা. ফোটা গুলো সব রঙের আলো সমান ভাবে ছোডিয়ে দায়. তাই পাত্লা মেখ শাদা. কিন্তু বৃষ্টির মেখ অনেক পুরু আলো অপরেই ছরিয় ফিরে জায় নিজ পরচন তো খুব কম আশে তাই নিজ থেকে মেকটা ধুষর কালো দেখায়।
- m3:  তাইলে মেক্ঠার ধুযা লাগো না?
- b4:  উল্তো, মেগি এখন তোমার কাপোর ধুয়ে দিছে মামা।
- t5:  ধাধা, মেগ তো পানি ফোটা, তাহলে মেগ আকাশ থেকে পোডে জাইনা কেলো? উত্তোর কমেন্টে লেখো!
Takes: ElevenLabs eleven_v4, fixed voices, one generation per character, generations_count 1 (flow npP0XjzchQ6k8LsarLWg). Lines cut for EXP-bithi-001: "মেঘটা শুধু অনেক পুরু", "আলো পার হয়,", "একদম পরিষ্কার", Boltu's callback and Bithi's "একদম ঠিক!" were generated but left out.
