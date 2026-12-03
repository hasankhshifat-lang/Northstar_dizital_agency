# Whisper check (Groq whisper-large-v3, language bn) of every cut line vs the script — all words present, phonetic spelling only
- m1: সুনলি, কুকার গথা কোয়, সিটি দিলেই রামনা ফাস্ট।
- b1: পাতিলে ভাত হোইতে এতো দেরি, কুকারে এতো তারতেরি কেন।
- t1: জাদু না মামা, ধাকনা আঠকানো, তাই বাশ্পো বের হতে পারে না, ভেতুরে চাপ বারে।
- t2: চাপ বাডলে পানির স্ফুটনাংকো বাডে. খোলা বাদিলে পানি এক্ষো ডিগ্রিতেই ফোটে, কিন্তু কুকারে প্রায এক্ষো বিশ ডিগ্রি. বেশি গরুমে চাল তারাতারি শেধো হয়।
- t3: আর সিটির ভারটা মুখ ছেপে রাখে। চাপ বেশি হলে উঠে বার্তি বাশ্কো ছেরে দায়।
- b2: ও, সাবদে রান্ডা হোয় না, গরমে হয়।
- m2: তাইলে কেতলিতেও সিটি বশাই জা ফাস্ট হোইবু
- m3: ছাটা সিটি ছিনে না?
- t5: দাধা, পাহারের চুডায়ে বাতাশের চাপ কম, সেখানে পানি এক্ষো ডিগ্রির আগে ফোটে না পডে?
Takes: ElevenLabs eleven_v4, fixed voices, one call per character, generations_count 1 (flow NHfcbdAvWpxfXLI1thzN). "কমেন্টে লেখো!" was cut from the end of t5 to keep the Short at 45 s (it stays in the caption).
