# Whisper check (Groq whisper-large-v3, language bn) of every cut line vs the script — all content words present, phonetic spelling only (m2's filler 'উমম' is dropped by Whisper, audible in the take; t3 checked in two halves because the text response stopped mid-line)
- m1:  শুটজটা সারা দিন যোইলা যোইলা গরমে লাল হয়া গাসে দারা এটু বাতাশ দি
- b1:  কিন্তু মামা সকালে উঠার সময় আতো শুর্জো লাল থাকে।
- m2:  ঘুম থেকা উটলে চোখ লাল হয়না?
- t1:  মামা, শুর্জের রঙ্গ বদলায় না, বদলায় আলোর বধ।
- t2:  দাখো, লম্বা বোতোলে পানি আর একটু দুদ আর এক মাধাই টোর্চ।
- b2:  আরে, টোরচের কাছে পানিটা নিল ছে, কিন্তু শেশ মাঠায় কম লা।
- t3:  দুপুরে শুর্জো মাথার উপরে, তখন আলো বাতাশের অল্পপথ পেডিয়াশে, কিন্তু শকাল শন্ধায় শুর্জো থাকে দিগন্তে, আলোকে পের
- b3:  তাইতো আকের ধাদাই টরচটা কমলা দেখাছিলো।
- t4:  ঠিক ধরেছো
- m3:  তাইলে হমার পাখার বতাশ
- b4:  শুটজো তো ডুবে গাছে মামা।
- t5:  ধাধা, মেখ তো সাধা, তাহলে শুর্জাস্তে শুমায় মেখ হো কমলা দাখাই কানো? উত্তর কমন্টে লেখো!
- t3 (second half from 6.5 s): আলোকে পেরোতে হয় অনেক লম্বা পথ পথেই নিল আলো চাট দিকে ছোডিয় পডে তাই আমাদের চোখে বেশি আশে লাল আর কমলা
Takes: ElevenLabs eleven_v4, fixed voices, one generation per character, generations_count 1 (flow q1vGabvb4olS5rTQjmWs).
