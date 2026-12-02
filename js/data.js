// 学习内容数据（以北方/河内音为标准，南方差异在 note 中标注）
window.VN_DATA = {
  // 六个声调
  tones: [
    { name: "ngang", zh: "平声", mark: "无符号", example: "ma", meaning: "鬼", desc: "中平调，音高平稳不变，类似普通话一声但略低。" },
    { name: "huyền", zh: "玄声", mark: "左上撇（如 à）", example: "mà", meaning: "但是", desc: "低降调，从中低处缓慢下降，声音放松、偏低沉。" },
    { name: "sắc", zh: "锐声", mark: "右上撇（如 á）", example: "má", meaning: "妈妈（南）/ 脸颊（北）", desc: "高升调，类似普通话二声，但起点更高、上扬更快。" },
    { name: "hỏi", zh: "问声", mark: "问号形小钩（如 ả）", example: "mả", meaning: "坟墓", desc: "降升调（北音），先降后升，类似普通话三声。" },
    { name: "ngã", zh: "跌声", mark: "波浪号（如 ã）", example: "mã", meaning: "马（汉越）/ 代码", desc: "高升调，中间带喉部短暂中断（像嗓子“卡”一下再升起）。南方常与问声读法相同。" },
    { name: "nặng", zh: "重声", mark: "下点（如 ạ）", example: "mạ", meaning: "秧苗", desc: "低降短促调，迅速下沉并在喉部收住，类似短促的普通话四声。" }
  ],

  // 字母表
  letters: [
    { l: "a", ipa: "a", tip: "像“啊”，开口大" },
    { l: "ă", ipa: "ă", tip: "短促的“啊”，后面一定跟辅音" },
    { l: "â", ipa: "ə̆", tip: "短促的“呃”，后面一定跟辅音" },
    { l: "b", ipa: "ɓ", tip: "浊音 b，声带振动" },
    { l: "c", ipa: "k", tip: "不送气的“g/k”，像“哥”" },
    { l: "d", ipa: "z (北) / j (南)", tip: "北方读 z（像英语 zoo），南方读 y" },
    { l: "đ", ipa: "ɗ", tip: "浊音 d，舌尖抵上齿龈" },
    { l: "e", ipa: "ɛ", tip: "开口的“诶”，嘴张得较大" },
    { l: "ê", ipa: "e", tip: "闭口的“诶”" },
    { l: "g", ipa: "ɣ", tip: "喉部摩擦的 g；在 i/e/ê 前写作 gh" },
    { l: "h", ipa: "h", tip: "像“喝”的声母" },
    { l: "i", ipa: "i", tip: "像“衣”（短 i）" },
    { l: "k", ipa: "k", tip: "同 c，只用在 i/e/ê/y 前" },
    { l: "l", ipa: "l", tip: "同普通话 l" },
    { l: "m", ipa: "m", tip: "同普通话 m" },
    { l: "n", ipa: "n", tip: "同普通话 n" },
    { l: "o", ipa: "ɔ", tip: "开口的“喔”" },
    { l: "ô", ipa: "o", tip: "圆唇闭口的“哦”" },
    { l: "ơ", ipa: "əː", tip: "长音的“呃”" },
    { l: "p", ipa: "p", tip: "多出现在词尾，只闭唇不送气" },
    { l: "q", ipa: "k", tip: "只与 u 连用：qu 读 [kw]" },
    { l: "r", ipa: "z (北) / r (南)", tip: "北方读 z，南方读卷舌 r" },
    { l: "s", ipa: "s (北) / ʂ (南)", tip: "北方读 s，南方读卷舌 sh" },
    { l: "t", ipa: "t", tip: "不送气的 t，像“的”" },
    { l: "u", ipa: "u", tip: "像“乌”" },
    { l: "ư", ipa: "ɨ", tip: "嘴型像发“衣”，舌位像发“乌”——不圆唇的 u" },
    { l: "v", ipa: "v", tip: "上齿咬下唇的 v" },
    { l: "x", ipa: "s", tip: "读 s（像“丝”的声母）" },
    { l: "y", ipa: "i", tip: "同 i" }
  ],

  // 复合辅音
  clusters: [
    { l: "ch", ipa: "c", tip: "不送气，介于“知”和“吉”之间", ex: "cho（给）" },
    { l: "gh", ipa: "ɣ", tip: "同 g，用在 i/e/ê 前", ex: "ghế（椅子）" },
    { l: "gi", ipa: "z (北) / j (南)", tip: "北方读 z，南方读 y", ex: "gió（风）" },
    { l: "kh", ipa: "x", tip: "像“喝”，带明显摩擦", ex: "không（不）" },
    { l: "ng", ipa: "ŋ", tip: "后鼻音，可出现在词首", ex: "người（人）" },
    { l: "ngh", ipa: "ŋ", tip: "同 ng，用在 i/e/ê 前", ex: "nghe（听）" },
    { l: "nh", ipa: "ɲ", tip: "像“尼”的声母（舌面鼻音）", ex: "nhà（家）" },
    { l: "ph", ipa: "f", tip: "读 f", ex: "phở（河粉）" },
    { l: "th", ipa: "tʰ", tip: "送气的 t，像“特”", ex: "thịt（肉）" },
    { l: "tr", ipa: "c (北) / ʈ (南)", tip: "北方同 ch，南方卷舌", ex: "trà（茶）" },
    { l: "qu", ipa: "kw", tip: "像“夸”的声母", ex: "quá（太）" }
  ],

  // 主题词汇
  topics: [
    {
      id: "greet", name: "问候与礼貌", icon: "👋",
      words: [
        { vi: "Xin chào", zh: "你好" },
        { vi: "Chào anh", zh: "你好（对年长男性）" },
        { vi: "Chào chị", zh: "你好（对年长女性）" },
        { vi: "Cảm ơn", zh: "谢谢" },
        { vi: "Không có gì", zh: "不客气" },
        { vi: "Xin lỗi", zh: "对不起；打扰一下" },
        { vi: "Tạm biệt", zh: "再见" },
        { vi: "Hẹn gặp lại", zh: "回头见" },
        { vi: "Bạn khỏe không?", zh: "你好吗？" },
        { vi: "Tôi khỏe, cảm ơn", zh: "我很好，谢谢" },
        { vi: "Rất vui được gặp bạn", zh: "很高兴认识你" },
        { vi: "Bạn tên là gì?", zh: "你叫什么名字？" },
        { vi: "Tôi tên là ...", zh: "我叫……" },
        { vi: "Vâng", zh: "是的（礼貌，北）", note: "南方常说 Dạ" },
        { vi: "Không", zh: "不；没有" },
        { vi: "Tôi không hiểu", zh: "我不懂" },
        { vi: "Nói chậm một chút được không?", zh: "可以说慢一点吗？" }
      ]
    },
    {
      id: "pronoun", name: "人称代词", icon: "🧑",
      words: [
        { vi: "tôi", zh: "我（中性、正式）" },
        { vi: "bạn", zh: "你（同辈）；朋友" },
        { vi: "anh", zh: "哥哥；你（称年长男性）" },
        { vi: "chị", zh: "姐姐；你（称年长女性）" },
        { vi: "em", zh: "弟弟/妹妹；你（称年幼者）" },
        { vi: "ông", zh: "爷爷；先生（年长男性）" },
        { vi: "bà", zh: "奶奶；女士（年长女性）" },
        { vi: "cô", zh: "姑姑；小姐；女老师" },
        { vi: "chú", zh: "叔叔" },
        { vi: "chúng tôi", zh: "我们（不含听话人）" },
        { vi: "chúng ta", zh: "咱们（含听话人）" },
        { vi: "họ", zh: "他们" },
        { vi: "nó", zh: "它；他（随意/不礼貌）" }
      ]
    },
    {
      id: "number", name: "数字", icon: "🔢",
      words: [
        { vi: "một", zh: "1" }, { vi: "hai", zh: "2" }, { vi: "ba", zh: "3" },
        { vi: "bốn", zh: "4" }, { vi: "năm", zh: "5" }, { vi: "sáu", zh: "6" },
        { vi: "bảy", zh: "7" }, { vi: "tám", zh: "8" }, { vi: "chín", zh: "9" },
        { vi: "mười", zh: "10" },
        { vi: "mười một", zh: "11" },
        { vi: "mười lăm", zh: "15", note: "个位 5 在 10 之后读 lăm" },
        { vi: "hai mươi", zh: "20", note: "20 起 mười 变为 mươi（平声）" },
        { vi: "hai mươi mốt", zh: "21", note: "个位 1 读 mốt" },
        { vi: "hai mươi tư", zh: "24", note: "个位 4 常读 tư" },
        { vi: "một trăm", zh: "100" },
        { vi: "một nghìn", zh: "1,000", note: "南方说 một ngàn" },
        { vi: "mười nghìn", zh: "10,000（一万）" },
        { vi: "một triệu", zh: "1,000,000（一百万）" },
        { vi: "một tỷ", zh: "10 亿" }
      ]
    },
    {
      id: "family", name: "家庭", icon: "👨‍👩‍👧",
      words: [
        { vi: "gia đình", zh: "家庭" },
        { vi: "bố", zh: "爸爸（北）", note: "南方说 ba" },
        { vi: "mẹ", zh: "妈妈（北）", note: "南方说 má" },
        { vi: "anh trai", zh: "哥哥" },
        { vi: "chị gái", zh: "姐姐" },
        { vi: "em trai", zh: "弟弟" },
        { vi: "em gái", zh: "妹妹" },
        { vi: "vợ", zh: "妻子" },
        { vi: "chồng", zh: "丈夫" },
        { vi: "con", zh: "孩子" },
        { vi: "con trai", zh: "儿子" },
        { vi: "con gái", zh: "女儿" },
        { vi: "ông bà", zh: "祖父母" }
      ]
    },
    {
      id: "food", name: "饮食", icon: "🍜",
      words: [
        { vi: "ăn", zh: "吃" },
        { vi: "uống", zh: "喝" },
        { vi: "cơm", zh: "米饭；饭" },
        { vi: "phở", zh: "河粉" },
        { vi: "bánh mì", zh: "越南法棍；面包" },
        { vi: "nước", zh: "水" },
        { vi: "cà phê sữa đá", zh: "冰奶咖啡" },
        { vi: "trà", zh: "茶" },
        { vi: "bia", zh: "啤酒" },
        { vi: "thịt bò", zh: "牛肉" },
        { vi: "thịt gà", zh: "鸡肉" },
        { vi: "thịt lợn", zh: "猪肉（北）", note: "南方说 thịt heo" },
        { vi: "cá", zh: "鱼" },
        { vi: "rau", zh: "蔬菜" },
        { vi: "hoa quả", zh: "水果（北）", note: "南方说 trái cây" },
        { vi: "ngon", zh: "好吃" },
        { vi: "cay", zh: "辣" },
        { vi: "Không cay", zh: "不要辣" },
        { vi: "Cho tôi ...", zh: "请给我……" },
        { vi: "Tính tiền", zh: "买单；结账" }
      ]
    },
    {
      id: "shop", name: "购物", icon: "🛍️",
      words: [
        { vi: "Bao nhiêu tiền?", zh: "多少钱？" },
        { vi: "mua", zh: "买" },
        { vi: "bán", zh: "卖" },
        { vi: "tiền", zh: "钱" },
        { vi: "đồng", zh: "越南盾（货币单位）" },
        { vi: "đắt", zh: "贵（北）", note: "南方说 mắc" },
        { vi: "rẻ", zh: "便宜" },
        { vi: "giảm giá", zh: "打折；降价" },
        { vi: "Bớt một chút được không?", zh: "便宜一点可以吗？" },
        { vi: "tiền mặt", zh: "现金" },
        { vi: "chuyển khoản", zh: "转账" },
        { vi: "cái này", zh: "这个" },
        { vi: "cái kia", zh: "那个" },
        { vi: "to", zh: "大", note: "也说 lớn" },
        { vi: "nhỏ", zh: "小" }
      ]
    },
    {
      id: "travel", name: "交通出行", icon: "🛵",
      words: [
        { vi: "... ở đâu?", zh: "……在哪里？" },
        { vi: "khách sạn", zh: "酒店" },
        { vi: "sân bay", zh: "机场" },
        { vi: "nhà ga", zh: "火车站" },
        { vi: "xe buýt", zh: "公交车" },
        { vi: "xe máy", zh: "摩托车" },
        { vi: "rẽ trái", zh: "左转" },
        { vi: "rẽ phải", zh: "右转" },
        { vi: "đi thẳng", zh: "直走" },
        { vi: "dừng lại", zh: "停下" },
        { vi: "gần", zh: "近" },
        { vi: "xa", zh: "远" },
        { vi: "nhà vệ sinh", zh: "洗手间" },
        { vi: "bệnh viện", zh: "医院" }
      ]
    },
    {
      id: "time", name: "时间日期", icon: "🕒",
      words: [
        { vi: "bây giờ", zh: "现在" },
        { vi: "hôm nay", zh: "今天" },
        { vi: "hôm qua", zh: "昨天" },
        { vi: "ngày mai", zh: "明天" },
        { vi: "Mấy giờ rồi?", zh: "几点了？" },
        { vi: "giờ", zh: "点钟；小时" },
        { vi: "phút", zh: "分钟" },
        { vi: "sáng", zh: "早上" },
        { vi: "trưa", zh: "中午" },
        { vi: "chiều", zh: "下午" },
        { vi: "tối", zh: "晚上" },
        { vi: "tuần", zh: "星期；周" },
        { vi: "tháng", zh: "月" },
        { vi: "năm", zh: "年" },
        { vi: "thứ hai", zh: "星期一" },
        { vi: "thứ bảy", zh: "星期六" },
        { vi: "chủ nhật", zh: "星期日" }
      ]
    },
    {
      id: "work", name: "工作与商务", icon: "💼",
      words: [
        { vi: "công ty", zh: "公司" },
        { vi: "công việc", zh: "工作" },
        { vi: "cuộc họp", zh: "会议" },
        { vi: "hợp đồng", zh: "合同" },
        { vi: "dự án", zh: "项目" },
        { vi: "báo cáo", zh: "报告" },
        { vi: "ngân sách", zh: "预算" },
        { vi: "chi phí", zh: "成本；费用" },
        { vi: "giá", zh: "价格" },
        { vi: "doanh thu", zh: "营业收入" },
        { vi: "lợi nhuận", zh: "利润" },
        { vi: "hóa đơn", zh: "发票；账单" },
        { vi: "thuế", zh: "税" },
        { vi: "kế toán", zh: "会计" },
        { vi: "nhà máy", zh: "工厂" },
        { vi: "giám đốc", zh: "经理；总监" },
        { vi: "đồng nghiệp", zh: "同事" }
      ]
    },
    {
      id: "hanviet", name: "汉越词（中文母语者捷径）", icon: "🀄",
      words: [
        { vi: "Việt Nam", zh: "越南" },
        { vi: "Trung Quốc", zh: "中国" },
        { vi: "học sinh", zh: "学生" },
        { vi: "đại học", zh: "大学" },
        { vi: "quốc gia", zh: "国家" },
        { vi: "kinh tế", zh: "经济" },
        { vi: "văn hóa", zh: "文化" },
        { vi: "lịch sử", zh: "历史" },
        { vi: "vấn đề", zh: "问题" },
        { vi: "chú ý", zh: "注意" },
        { vi: "điện thoại", zh: "电话" },
        { vi: "thời gian", zh: "时间" },
        { vi: "phát triển", zh: "发展" },
        { vi: "quản lý", zh: "管理" },
        { vi: "đầu tư", zh: "投资" }
      ]
    },
    {
      id: "basic", name: "常用动词与形容词", icon: "⭐",
      words: [
        { vi: "là", zh: "是" },
        { vi: "có", zh: "有；是" },
        { vi: "đi", zh: "去；走" },
        { vi: "đến", zh: "来；到" },
        { vi: "muốn", zh: "想要" },
        { vi: "biết", zh: "知道；会" },
        { vi: "hiểu", zh: "懂；理解" },
        { vi: "nói", zh: "说" },
        { vi: "học", zh: "学习" },
        { vi: "làm", zh: "做" },
        { vi: "thích", zh: "喜欢" },
        { vi: "tốt", zh: "好" },
        { vi: "đẹp", zh: "漂亮" },
        { vi: "nóng", zh: "热" },
        { vi: "lạnh", zh: "冷" },
        { vi: "mệt", zh: "累" }
      ]
    }
  ],

  // 语法速览
  grammar: [
    {
      title: "基本语序：主 + 谓 + 宾（与中文相同）",
      body: "越南语没有词形变化，语序决定意思。",
      examples: [["Tôi học tiếng Việt.", "我学越南语。"], ["Anh ấy uống cà phê.", "他喝咖啡。"]]
    },
    {
      title: "修饰语放在后面（与中文相反）",
      body: "形容词、所属、限定成分都放在名词之后：“名词 + 修饰语”。",
      examples: [["nhà đẹp", "漂亮的房子（房子+漂亮）"], ["sách của tôi", "我的书（书+的+我）"], ["người Trung Quốc", "中国人（人+中国）"]]
    },
    {
      title: "否定：không + 动词/形容词",
      body: "“chưa”表示“还没”，“đừng”表示“别”。",
      examples: [["Tôi không biết.", "我不知道。"], ["Tôi chưa ăn.", "我还没吃。"], ["Đừng lo.", "别担心。"]]
    },
    {
      title: "一般疑问句：... có ... không?",
      body: "句尾加 không 构成是非问；问完成用 ... chưa?",
      examples: [["Bạn có khỏe không?", "你好吗？"], ["Bạn ăn cơm chưa?", "你吃饭了吗？"]]
    },
    {
      title: "时态标记：đã（过去）/ đang（正在）/ sẽ（将要）",
      body: "动词本身不变，在前面加时间副词即可；句尾 rồi 表示“已经……了”。",
      examples: [["Tôi đã đến.", "我到了。"], ["Tôi đang làm việc.", "我正在工作。"], ["Tôi sẽ đi.", "我将要去。"], ["Xong rồi.", "完成了。"]]
    },
    {
      title: "量词（类别词）",
      body: "和中文一样数量 + 量词 + 名词：cái（物品）、con（动物/部分物品）、quyển/cuốn（书）、người（人）、chiếc（交通工具等）。",
      examples: [["hai con mèo", "两只猫"], ["một quyển sách", "一本书"], ["ba người bạn", "三个朋友"]]
    },
    {
      title: "复数：những / các",
      body: "các 指“全部这些”，những 指“一些/某些”。",
      examples: [["các bạn", "各位朋友/你们"], ["những ngày đó", "那些日子"]]
    },
    {
      title: "称谓系统是关键",
      body: "越南语“你/我”随对方年龄、性别、关系而变：对年长男性自称 em、称对方 anh；对长辈自称 cháu、称对方 ông/bà/chú/cô。商务场合不确定时用 anh/chị 称呼对方、tôi 自称较稳妥。",
      examples: [["Em chào anh.", "（我向你）问好，哥。"], ["Chị ơi, cho em hỏi.", "姐，请问一下。"]]
    }
  ]
};
