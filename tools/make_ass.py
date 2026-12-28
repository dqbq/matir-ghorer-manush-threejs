subs = [
 ("মিতু","#ffb3c1","মা, আজকে কী রান্না করছ?",11.6,14.4),
 ("আমেনা","#7fe3d0","ভাত রান্না করছি মা। আর একটু আলু ভর্তা।",14.6,18.4),
 ("মিতু","#ffb3c1","মা, ডিম নেই?",18.6,20.4),
 ("আমেনা","#7fe3d0","আজকে নেই মা। তোর বাবা টাকা নিয়ে এলে কিনে দেব।",23.2,27.0),
 ("মিতু","#ffb3c1","আচ্ছা মা।",27.2,28.7),
 ("রহিম","#ffd27f","আমেনা, ভাত দাও। মাঠে যেতে হবে।",31.6,34.4),
 ("আমেনা","#7fe3d0","এই যে দিচ্ছি। আর শোনো, ঘরের চালটা আবার ফুটো হয়েছে। বৃষ্টি হলে পানি পড়ে।",36.2,40.6),
 ("রহিম","#ffd27f","জানি। এই সপ্তাহে কিছু টাকা জমাতে পারলে ঠিক করব।",40.8,44.2),
 ("আমেনা","#7fe3d0","তোমার কথায় তো সপ্তাহ শেষ হয়ে মাস হয়ে যায়।",44.4,47.6),
 ("রহিম","#ffd27f","অভাবের সংসারে সময়ও বড় ধীরে চলে গো।",47.8,51.6),
]
def ts(s): return f"{int(s//3600)}:{int(s//60)%60:02d}:{s%60:05.2f}"
def col(h): return "&H00"+h[5:7]+h[3:5]+h[1:3]
out = ["[Script Info]","ScriptType: v4.00+","PlayResX: 1080","PlayResY: 1920","",
"[V4+ Styles]",
"Format: Name, Fontname, Fontsize, PrimaryColour, BackColour, Bold, Alignment, MarginL, MarginR, MarginV, BorderStyle, Outline, Shadow",
"Style: Sub,Noto Sans Bengali,52,&H00FFFFFF,&H99000000,0,2,60,60,150,3,2,0",
"Style: Title,Noto Sans Bengali,96,&H00FFFFFF,&H66000000,1,8,40,40,260,3,2,0",
"Style: TitleSub,Noto Sans Bengali,52,&H00FFFFFF,&H66000000,0,8,40,40,380,3,2,0","",
"[Events]","Format: Layer, Start, End, Style, Text",
f"Dialogue: 0,{ts(0.3)},{ts(7.8)},Title,মাটির ঘরের মানুষ",
f"Dialogue: 0,{ts(0.3)},{ts(7.8)},TitleSub,দৃশ্য ১ — গ্রামের সকাল"]
for who,c,text,a,b in subs:
    out.append(f"Dialogue: 0,{ts(a)},{ts(b)},Sub,{{\\c{col(c)}\\b1}}{who}:  {{\\c&H00FFFFFF&\\b0}}{text}")
open('/tmp/subs.ass','w').write("\n".join(out))
print('ass written')
