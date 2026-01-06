// 知识库简介气泡组件

import { useEffect, useState } from 'react';
import { BookOpen, Sparkles, X } from 'lucide-react';

interface BuiltinKnowledge {
  id: string;
  name: string;
  description: string;
  itemCount: number;
  lastUpdated: string;
  type: 'builtin' | 'custom';
  format: 'json' | 'md';
}

interface KnowledgeBubbleProps {
  knowledge: BuiltinKnowledge;
  onClose: () => void;
}

export default function KnowledgeBubble({ knowledge, onClose }: KnowledgeBubbleProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // 动画进入
    requestAnimationFrame(() => setIsVisible(true));
  }, []);

  // 根据不同知识库类型获取更详细的简介内容
  const getDetailedIntro = (kb: BuiltinKnowledge) => {
    const introMap: Record<string, { title: string; intro: string; details: string[]; tips: string }> = {
      'tarot-meanings': {
        title: '🔮 塔罗牌义知识库',
        intro: '包含78张塔罗牌的完整牌义体系',
        details: [
          '大阿卡纳 22 张：愚者到世界，代表人生重大课题',
          '小阿卡纳 56 张：权杖、圣杯、宝剑、星币四组',
          '每张牌包含：正位、逆位含义，爱情、事业、健康、财运解读',
          '象征意义、关键词、精神指引'
        ],
        tips: '这是AI占卜解读的核心知识库，确保对每张牌都有准确理解'
      },
      'spread-definitions': {
        title: '🃏 牌阵定义知识库',
        intro: '各种经典塔罗牌阵的使用指南',
        details: [
          '初级牌阵：单张、三张牌阵',
          '中级牌阵：马蹄形、关系牌阵、圣三角',
          '高级牌阵：凯尔特十字（10张牌）',
          '每个牌阵包含：位置含义、适用场景、解读重点'
        ],
        tips: '牌阵选择影响解读深度和角度'
      },
      'reading-templates': {
        title: '📜 解读模板知识库',
        intro: '专业的塔罗解读话术和结构模板',
        details: [
          '通用解读结构：整体能量→逐牌解读→综合分析→建议指引',
          '特定牌阵模板：凯尔特十字、关系牌阵等专用模板',
          '主题解读模板：感情、事业、财运等专项解读',
          '心理按摩话术：温暖、鼓励、正能量的表达方式'
        ],
        tips: '模板确保解读完整、专业、有温度'
      },
      'fortune-reading-cases': {
        title: '📖 占卜实战案例库',
        intro: '真实塔罗占卜案例集锦',
        details: [
          '感情占卜案例：单身桃花、恋爱关系、婚姻状况',
          '事业占卜案例：求职、晋升、创业、职场关系',
          '财运占卜案例：投资决策、收入变化、债务问题',
          '综合运势案例：人生抉择、迷茫困惑、成长建议'
        ],
        tips: '案例库帮助AI理解实际问题与塔罗解读的结合'
      },
      'symbolism-knowledge': {
        title: '🎭 塔罗符号学知识库',
        intro: '深入理解塔罗牌中的各种符号象征',
        details: [
          '颜色符号：红、蓝、金、黑等颜色的心理暗示',
          '动物符号：狮子、鹰、蛇、狗等动物的代表意义',
          '植物符号：玫瑰、百合、棕榈、月桂等植物寓意',
          '物体符号：钥匙、天平、灯笼、塔等物品含义'
        ],
        tips: '符号是塔罗的语言，掌握符号才能深入解读'
      },
      'element-interpretations': {
        title: '🌪️ 四元素解读知识库',
        intro: '火、水、风、土四元素的塔罗解读体系',
        details: [
          '火元素（权杖）：激情、行动、创造力、能量',
          '水元素（圣杯）：情感、关系、直觉、潜意识',
          '风元素（宝剑）：思想、沟通、冲突、理智',
          '土元素（星币）：物质、财富、健康、现实'
        ],
        tips: '元素分析是快速把握牌义的重要方法'
      },
      'numerology-in-tarot': {
        title: '🔢 塔罗数字学知识库',
        intro: '数字在塔罗中的灵性和数学意义',
        details: [
          '0-9 的基础数字：各自独特的能量特征',
          '10-21 的双位数：基础数字的强化和组合',
          '数字与生命灵数：对应个人成长阶段',
          '数字序列：斐波那契、质数等特殊模式'
        ],
        tips: '数字学提供另一层解读维度'
      },
      'reversed-cards-guide': {
        title: '🔃 逆位解读指南知识库',
        intro: '掌握逆位塔罗牌的解读方法',
        details: [
          '逆位不是"坏"：可能表示能量延迟、内化或需要调整',
          '解读方法：能量减弱、方向相反、过度表达、即将结束',
          '常见误区：不要简单理解为正位的反义',
          '实用技巧：结合整体牌阵和直觉综合判断'
        ],
        tips: '逆位牌往往提供更深层的洞察'
      },
      'card-combinations': {
        title: '🔗 牌阵组合解读知识库',
        intro: '塔罗牌之间的组合含义和相互影响',
        details: [
          '相邻牌：位置靠近的牌之间存在关联',
          '对位牌：牌阵中对称位置的牌相互呼应',
          '元素强化：多张同元素牌增强该元素能量',
          '经典组合：如恋人+恶魔=有毒关系'
        ],
        tips: '单张牌义是基础，组合解读见真章'
      },
      'reading-ethics': {
        title: '⚖️ 占卜师职业操守知识库',
        intro: '塔罗占卜师的职业道德和伦理规范',
        details: [
          '保密原则：保护客户隐私和占卜内容',
          '客观中立：不夸大能力，不制造恐慌',
          '尊重自主：帮助客户做决定，而非替其决定',
          '持续学习：不断提升专业能力和灵性修养'
        ],
        tips: '职业道德是成为优秀占卜师的基石'
      },
      'tarot-history': {
        title: '📜 塔罗历史知识库',
        intro: '塔罗牌的起源、演变和文化背景',
        details: [
          '起源争议：15世纪意大利 vs 古埃及起源说',
          '演变历程：从游戏纸牌到神秘学工具',
          '主要流派：韦特塔罗、托特塔罗、马赛塔罗等',
          '文化影响：在艺术、文学、心理学中的应用'
        ],
        tips: '了解历史有助于更深层理解塔罗'
      },
      'client-communication': {
        title: '💬 客户沟通技巧知识库',
        intro: '与咨询客户有效沟通的实用方法',
        details: [
          '提问技巧：开放式问题、澄清式追问',
          '倾听能力：专注、共情、不做评判',
          '反馈方式：肯定、鼓励、建设性建议',
          '处理情绪：应对客户的焦虑、恐惧、抗拒'
        ],
        tips: '良好的沟通是成功占卜的关键'
      },
      'psychological-guidance': {
        title: '🌟 心理按摩指南知识库',
        intro: '塔罗解读中的心理支持和正能量引导',
        details: [
          '共情表达：理解客户的困惑和痛苦',
          '积极重构：从困境中发现成长机会',
          '赋能话语：激发客户的内在力量和智慧',
          '资源链接：建议专业心理支持渠道'
        ],
        tips: '塔罗是疗愈工具，而非预言工具'
      },
      'astrology-correspondences': {
        title: '🌟 占星对应知识库',
        intro: '塔罗牌与占星学的对应关系',
        details: [
          '星座对应：如皇帝对应白羊座',
          '行星对应：如月亮对应女祭司',
          '宫位含义：与塔罗牌阵位置的关联',
          '综合解读：结合占星提供更丰富的视角'
        ],
        tips: '占星对应为塔罗解读增添宇宙维度'
      },
      'color-symbolism': {
        title: '🎨 色彩象征知识库',
        intro: '塔罗牌中颜色的象征意义',
        details: [
          '红色：激情、行动、生命力、警告',
          '蓝色：冷静、智慧、沟通、灵性',
          '黄色：智慧、光明、喜悦、能量',
          '绿色：成长、治愈、财富、平衡',
          '紫色：灵性、神秘、转化、智慧',
          '黑色：神秘、未知、潜意识、保护'
        ],
        tips: '色彩是最直接的视觉语言'
      }
    };

    return introMap[kb.id] || {
      title: `📚 ${kb.name}`,
      intro: kb.description,
      details: [`包含 ${kb.itemCount} 个项目`, `更新于 ${kb.lastUpdated}`],
      tips: '内置知识库为AI提供专业支持'
    };
  };

  const info = getDetailedIntro(knowledge);

  return (
    <div
      className={`fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity duration-200 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      onClick={onClose}
    >
      <div
        className={`mystic-card max-w-md w-full transition-all duration-300 ${
          isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-mystic-gold/20">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-mystic-gold/20 rounded-lg">
              <BookOpen className="w-5 h-5 text-mystic-gold" />
            </div>
            <div>
              <h3 className="text-lg font-bold mystic-text">{info.title}</h3>
              <div className="flex items-center gap-2 mt-1">
                {knowledge.type === 'builtin' ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    <Sparkles className="w-3 h-3" />
                    内置
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                    自定义
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-mystic-text-secondary hover:text-mystic-text p-1 hover:bg-mystic-gold/10 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 简介 */}
        <div className="mb-4">
          <p className="mystic-text text-sm font-medium mb-2">{info.intro}</p>
          <div className="space-y-2">
            {info.details.map((detail, index) => (
              <div key={index} className="flex items-start gap-2">
                <span className="text-mystic-gold mt-0.5">•</span>
                <span className="mystic-text-secondary text-sm">{detail}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 提示 */}
        <div className="bg-mystic-gold/10 border border-mystic-gold/20 rounded-lg p-3">
          <p className="mystic-text-muted text-xs">
            💡 <strong className="mystic-text-secondary">提示：</strong>{info.tips}
          </p>
        </div>
      </div>
    </div>
  );
}
