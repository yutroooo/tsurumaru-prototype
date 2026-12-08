// ダミーデータ（人物・店舗・病院名はすべて架空）

const SERVICE_NAME = "となりの生き物相談室";

const ANIMAL_GROUPS = [
  {
    id: "reptile", name: "爬虫類", emoji: "🦎",
    kinds: [
      { id: "snake", name: "ヘビ", emoji: "🐍" },
      { id: "gecko", name: "ヤモリ", emoji: "🦎" },
      { id: "lizard", name: "トカゲ", emoji: "🦎" },
      { id: "turtle", name: "カメ・リクガメ", emoji: "🐢" },
      { id: "reptile_other", name: "その他", emoji: "✏️", other: true },
    ],
  },
  {
    id: "amphibian", name: "両生類", emoji: "🐸",
    kinds: [
      { id: "frog", name: "カエル", emoji: "🐸" },
      { id: "newt", name: "イモリ・サンショウウオ", emoji: "🦎" },
      { id: "amphibian_other", name: "その他", emoji: "✏️", other: true },
    ],
  },
  {
    id: "bird", name: "鳥類", emoji: "🦜",
    kinds: [
      { id: "parrot", name: "インコ・オウム", emoji: "🦜" },
      { id: "finch", name: "フィンチ類", emoji: "🐦" },
      { id: "raptor", name: "猛禽類", emoji: "🦉" },
      { id: "bird_other", name: "その他", emoji: "✏️", other: true },
    ],
  },
  {
    id: "mammal", name: "哺乳類", emoji: "🦔",
    kinds: [
      { id: "hedgehog", name: "ハリネズミ", emoji: "🦔" },
      { id: "glider", name: "フクロモモンガ", emoji: "🐿️" },
      { id: "ferret", name: "フェレット", emoji: "🦦" },
      { id: "degu", name: "デグー・チンチラ", emoji: "🐭" },
      { id: "mammal_other", name: "その他", emoji: "✏️", other: true },
    ],
  },
];

// 相談の時期。飼育前（これから迎える）の相談も受け付ける
const STAGES = {
  care: { name: "飼育中の相談", note: "いま飼っている子のこと" },
  pre:  { name: "飼育前の相談", note: "これから迎える準備・環境づくり" },
};

// stages：どの時期の相談で選べるか
const TOPICS = [
  { id: "setup", name: "お迎えの準備", note: "ケージ・器具・セットアップ", stages: ["pre"] },
  { id: "choose", name: "種・個体の選び方", note: "飼いやすさ・迎える先", stages: ["pre"] },
  { id: "env", name: "飼育環境", note: "ケージ・温度・湿度・照明", stages: ["care", "pre"] },
  { id: "food", name: "エサ・食欲", note: "種類・量・頻度・拒食", stages: ["care", "pre"] },
  { id: "molt", name: "脱皮・換羽", note: "脱皮不全・羽の生え変わり", stages: ["care"] },
  { id: "breed", name: "繁殖", note: "ペアリング・産卵・孵化", stages: ["care"] },
  { id: "morph", name: "モルフ・品種", note: "遺伝・見分け方", stages: ["care", "pre"] },
  { id: "handling", name: "ハンドリング・慣らし", note: "触り方・ストレス", stages: ["care"] },
  { id: "health", name: "体調の変化が気になる", note: "いつもと様子が違う", stages: ["care"] },
  { id: "other", name: "その他", note: "", stages: ["care", "pre"] },
];

// 緊急性チェック（仮の文言。実運用前に獣医師の確認が必要）
// 食べない期間の目安は種類や季節で大きく変わるため、拒食だけでは受診をすすめない（相談内容に書いてもらう）
const URGENT_CHECKS = [
  "ぐったりして、ほとんど動かない",
  "口を開けて呼吸している・呼吸の音がおかしい",
  "出血している、またはけがをしている",
  "急に様子が変わった（ふらつく・けいれんする など）",
  "食べたエサを吐き戻した",
  "お尻（総排泄孔）から腸などが出ている（脱腸）",
];

// 上の項目に当てはまらない気になる様子。選ぶと内容を書く欄が出る
const URGENT_OTHER = "その他（上にない気になる様子がある）";

// 相談相手は、第一種動物取扱業の登録または獣医師免許を持っていることが条件
const EXPERT_TYPES = {
  shop:     { name: "ショップ",   emoji: "🏪", license: "第一種動物取扱業", desc: "第一種動物取扱業に登録し、生体と飼育用品を扱うお店のスタッフ", can: ["飼育用品の選び方", "ケージのレイアウト", "お迎えの準備と飼い始めの相談"] },
  breeder:  { name: "ブリーダー", emoji: "🥚", license: "第一種動物取扱業", desc: "第一種動物取扱業に登録し、特定の種を繁殖している専門家", can: ["繁殖・産卵・孵化", "モルフや遺伝", "種ごとの細かな飼育ノウハウ"] },
  vet:      { name: "獣医師",     emoji: "🩺", license: "獣医師免許", desc: "獣医師免許を持ち、エキゾチックアニマルを診療する獣医師", can: ["体調の変化についての相談", "受診が必要かどうかの目安", "動物病院の受診の案内"] },
};

// 名前の登録ルール：獣医師は本名と所属、ショップ・ブリーダーは店名・屋号で登録する
// license：登録・免許の内容（登録番号はプロトタイプ用の架空のもの）
const EXPERTS = [
  {
    id: "e1", type: "shop", name: "ミドリ爬虫類店 スタッフ 森下",
    animals: ["snake", "gecko", "lizard", "turtle"],
    topics: ["setup", "choose", "env", "food", "handling", "other"],
    years: 12, hours: "11:00〜20:00（火曜休み）", reply: "当日中",
    verified: true, credential: "第一種動物取扱業（販売・保管）登録番号 東京都 第000101号",
    intro: "店頭で毎日たくさんの飼い始めの相談を受けています。「こんなこと聞いていいのかな」という内容こそ、気軽に聞いてください。",
    cannot: ["病気の診断や薬の指示", "他店で購入した生体の状態の保証"],
    voices: [
      { stars: 5, text: "ケージの温度の測り方から丁寧に教えてもらえました。" },
      { stars: 4, text: "よそのお店で買ったヤモリでも嫌な顔をされず助かりました。" },
    ],
  },
  {
    id: "e2", type: "shop", name: "とりのいえ 店長 佐伯",
    animals: ["parrot", "finch"],
    topics: ["setup", "choose", "env", "food", "molt", "handling"],
    years: 9, hours: "10:00〜19:00", reply: "半日以内",
    verified: true, credential: "第一種動物取扱業（販売・保管）登録番号 神奈川県 第000202号",
    intro: "インコ・フィンチ専門のお店です。保温や食事の切り替えなど、季節ごとのお世話の相談が得意です。",
    cannot: ["病気の診断や薬の指示", "飛べない・出血などの緊急時の対応"],
    voices: [{ stars: 5, text: "換羽期の食事について、具体的な量まで教えてもらえました。" }],
  },
  {
    id: "e3", type: "breeder", name: "ボールパイソン専門 Kブリーディング",
    animals: ["snake"],
    topics: ["breed", "morph", "food", "env"],
    years: 15, hours: "20:00〜23:00", reply: "1日以内",
    verified: true, credential: "第一種動物取扱業（販売）登録番号 埼玉県 第000303号",
    intro: "ボールパイソンを15年繁殖しています。拒食の乗り越え方やモルフの組み合わせなど、種に特化した相談に対応します。",
    cannot: ["病気の診断や薬の指示", "ボールパイソン以外のヘビの細かな相談"],
    voices: [
      { stars: 5, text: "拒食が続いて焦っていましたが、季節的なものと分かり落ち着けました。" },
      { stars: 5, text: "モルフの遺伝の考え方が一気に分かりました。" },
    ],
  },
  {
    id: "e4", type: "breeder", name: "ヤモリ工房 ひなた",
    animals: ["gecko", "lizard"],
    topics: ["choose", "breed", "morph", "molt", "env"],
    years: 7, hours: "土日 10:00〜18:00", reply: "2日以内",
    verified: true, credential: "第一種動物取扱業（販売）登録番号 千葉県 第000404号",
    intro: "レオパードゲッコーとクレステッドゲッコーを中心に繁殖しています。脱皮不全や産卵まわりの相談をどうぞ。",
    cannot: ["病気の診断や薬の指示"],
    voices: [{ stars: 4, text: "脱皮のときの湿度の上げ方が分かりやすかったです。" }],
  },
  {
    id: "e5", type: "shop", name: "リクガメ専門店 かめのこ堂 スタッフ 小川",
    animals: ["turtle"],
    topics: ["setup", "choose", "env", "food", "handling", "other"],
    years: 20, hours: "12:00〜19:00（水曜休み）", reply: "1日以内",
    verified: true, credential: "第一種動物取扱業（販売・保管）登録番号 東京都 第000505号",
    intro: "リクガメ専門店です。ケージや紫外線ライトの選び方から、温浴の頻度まで、初めてリクガメを迎える方の準備をお手伝いします。",
    cannot: ["病気の診断や薬の指示", "繁殖の専門的な相談"],
    voices: [{ stars: 5, text: "お迎え前にケージの組み方を相談でき、準備で迷わずに済みました。" }],
  },
  {
    id: "e6", type: "breeder", name: "ハリネズミ舎 こもれび",
    animals: ["hedgehog", "glider", "degu"],
    topics: ["choose", "env", "food", "handling", "breed"],
    years: 6, hours: "毎日 20:00〜23:00", reply: "1日以内",
    verified: true, credential: "第一種動物取扱業（販売）登録番号 大阪府 第000606号",
    intro: "ハリネズミを中心に繁殖しています。慣らし方や冬の温度管理など、日々のお世話の相談に乗ります。",
    cannot: ["病気の診断や薬の指示"],
    voices: [{ stars: 4, text: "触らせてくれない悩みに、根気よく付き合ってもらえました。" }],
  },
  {
    id: "e7", type: "vet", name: "高橋 誠一", nameType: "real", title: "つるかめ動物クリニック",
    animals: ["snake", "gecko", "lizard", "turtle", "frog", "newt"],
    topics: ["health", "env", "food", "molt"],
    years: 14, hours: "平日 13:00〜15:00", reply: "1日以内",
    verified: true, credential: "獣医師免許／爬虫類・両生類の診療あり",
    intro: "爬虫類・両生類の診療をしています。オンラインでは診断はできませんが、受診が必要かどうかの目安や、受診前に準備することをお伝えします。",
    cannot: ["オンラインでの診断・処方", "診察なしでの治療方針の決定"],
    voices: [{ stars: 5, text: "すぐ病院に行くべきか迷っていたので、判断の目安をもらえて安心しました。" }],
  },
  {
    id: "e8", type: "vet", name: "中村 さやか", nameType: "real", title: "そらのとり動物病院",
    animals: ["parrot", "finch", "raptor", "hedgehog", "glider", "ferret", "degu"],
    topics: ["health", "food", "molt", "env"],
    years: 10, hours: "火・木 18:00〜20:00", reply: "2日以内",
    verified: true, credential: "獣医師免許／鳥類・小型哺乳類の診療あり",
    intro: "鳥と小型哺乳類の診療をしています。小さな体の動物は体調の変化が分かりにくいので、気になることは早めにご相談ください。",
    cannot: ["オンラインでの診断・処方", "診察なしでの治療方針の決定"],
    voices: [{ stars: 5, text: "近くに鳥を診てくれる病院がなく不安でしたが、受診先の探し方まで教えてもらえました。" }],
  },
];

// トップの写真帯。写真が届いたら { src: "img/photos/xxx.jpg", alt: "…" } を並べる。空のあいだは仮の枠を出す
// cutout: 背景を透過した切り抜き写真（ぼかしの枠を付けない）
const PHOTOS = [
  { src: "img/photos/leopard-gecko.webp", cutout: true, alt: "ヒョウモントカゲモドキ", wide: true },
  { src: "img/photos/cockatiel.webp", cutout: true, alt: "オカメインコ" },
  { src: "img/photos/ball-python-friend.jpg", alt: "ボールパイソン" },
  { src: "img/photos/tortoise.webp", cutout: true, alt: "ケヅメリクガメ" },
  { src: "img/photos/hedgehog.webp", cutout: true, alt: "ヨツユビハリネズミ" },
  { src: "img/photos/ball-python.webp", cutout: true, alt: "ボールパイソン", wide: true },
  { src: "img/photos/horned-frog.webp", cutout: true, alt: "ツノガエル" },
  { src: "img/photos/fat-tailed-gecko.jpg", alt: "ニシアフリカトカゲモドキ" },
];

// 相手の種類ごとの自動返信（デモ用）
const AUTO_REPLIES = {
  shop: [
    "ご相談ありがとうございます。まず、いまのケージの大きさと、温度・湿度をどこで測っているか教えていただけますか？",
    "ありがとうございます。写真があればレイアウトも一緒に見られるので、送っていただけると助かります。",
    "その環境でしたら、まずは保温器具の位置を少し変えて、温度の差ができるようにしてみましょう。様子が変わらなければまた教えてください。",
  ],
  breeder: [
    "ご相談ありがとうございます。迎えてからどのくらいか、最後にエサを食べた日を教えてください。",
    "なるほど、この時期はよくあることです。体重を週に1回測って記録しておくと、心配な変化かどうか判断しやすくなります。",
    "体重が大きく減ってくるようなら、獣医師に相談するのがおすすめです。それまでは環境を変えすぎないようにしましょう。",
  ],
  vet: [
    "ご相談ありがとうございます。オンラインでは診断はできませんが、受診の目安をお伝えします。いつから、どのような様子か教えてください。",
    "ありがとうございます。その様子ですと、一度動物病院で診てもらうことをおすすめします。受診のときは、ケージの温度・湿度の記録と、便の写真があると役に立ちます。",
    "近くにエキゾチックアニマルを診られる病院がない場合は、事前に電話で「この種を診てもらえるか」を確認してから行くと安心です。",
  ],
};

// 初回表示用のダミー履歴
const SEED_HISTORY = [
  {
    id: "c-seed-1", expertId: "e3", createdAt: "2026-10-12T21:10:00",
    animalGroup: "reptile", animalKind: "snake", species: "ボールパイソン（パステル）", years: "1年", stage: "care", photos: { env: true, animal: true },
    topics: ["food"], detail: "3週間ほどエサを食べません。元気はあるのですが心配です。",
    urgent: [], status: "done", resolution: "解決した", rating: 5, comment: "落ち着いて様子を見られるようになりました。",
    messages: [
      { from: "me", summary: true, at: "2026-10-12T21:10:00" },
      { from: "them", text: "ご相談ありがとうございます。迎えてからどのくらいか、最後にエサを食べた日を教えてください。", at: "2026-10-12T21:40:00" },
      { from: "me", text: "迎えて1年です。最後に食べたのは9月20日ごろです。", at: "2026-10-12T21:45:00" },
      { from: "them", text: "なるほど、この時期はよくあることです。体重を週に1回測って記録しておくと、心配な変化かどうか判断しやすくなります。", at: "2026-10-12T22:05:00" },
    ],
  },
  {
    id: "c-seed-2", expertId: "e8", createdAt: "2026-10-20T18:30:00",
    animalGroup: "bird", animalKind: "parrot", species: "セキセイインコ", years: "3年", stage: "care", photos: { env: true, animal: true },
    topics: ["health"], detail: "最近ふくらんでじっとしている時間が長い気がします。",
    urgent: ["ぐったりして、ほとんど動かない"], status: "vet", resolution: "動物病院へ行く", rating: 4, comment: "",
    messages: [
      { from: "me", summary: true, at: "2026-10-20T18:30:00" },
      { from: "them", text: "ご相談ありがとうございます。オンラインでは診断はできませんが、受診の目安をお伝えします。いつから、どのような様子か教えてください。", at: "2026-10-20T19:02:00" },
      { from: "me", text: "3日前からです。エサは少し食べています。", at: "2026-10-20T19:05:00" },
      { from: "them", text: "ありがとうございます。その様子ですと、一度動物病院で診てもらうことをおすすめします。受診のときは、ケージの温度・湿度の記録と、便の写真があると役に立ちます。", at: "2026-10-20T19:20:00" },
    ],
  },
  {
    id: "c-seed-3", expertId: "e6", createdAt: "2026-10-23T21:15:00",
    animalGroup: "mammal", animalKind: "hedgehog", species: "ヨツユビハリネズミ", years: "2か月", stage: "care", photos: { env: true, animal: true },
    topics: ["handling"], detail: "いつも丸まってしまい、なかなか触らせてくれません。",
    urgent: [], status: "open", resolution: "", rating: 0, comment: "",
    messages: [
      { from: "me", summary: true, at: "2026-10-23T21:15:00" },
      { from: "them", text: "ご相談ありがとうございます。迎えて2か月なら、まだ環境に慣れている途中です。いまの1日のお世話の流れを教えてもらえますか？", at: "2026-10-23T21:50:00" },
    ],
  },
];
