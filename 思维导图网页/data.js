/* 由 build_data.py 生成：教材目录 + 知识点内容 + 课程图谱关联 */
window.COURSE = {
 "meta": {
  "course": "《人工智能》",
  "book": "人工智能概论（刘鹏 主编，清华大学出版社，2021）",
  "learnedChapters": 8,
  "chapters": 10,
  "sections": 53,
  "items": 170
 },
 "chapters": [
  {
   "no": 1,
   "title": "AI时代的起航",
   "learned": true,
   "intro": "从三次浪潮到三大学派，先建立对人工智能的整体认识：它是什么、从哪来、能做什么、需要什么能力。",
   "sections": [
    {
     "no": "1.1",
     "title": "一波三折的AI",
     "lead": "AI 七十余年经历多次起落，大数据与算力让它进入新阶段。",
     "concepts": [
      "AI发展历程"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "1.1.1",
       "title": "发展历程概览",
       "content": "1956 年达特茅斯会议提出“人工智能”；此后经历推理期、专家系统期、机器学习期，热潮与寒冬交替出现。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.1.2",
       "title": "大数据时代的人工智能",
       "content": "互联网产生海量数据，配合 GPU 算力与深度学习方法，语音、视觉等任务取得突破，AI 进入应用爆发期。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "1.2",
     "title": "AI如影随形",
     "lead": "AI 已嵌入日常应用，从感知、理解到生成与决策都有身影。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "1.2.1",
       "title": "手机美颜",
       "content": "基于人脸检测与关键点定位，对皮肤、五官做实时图像增强，是计算机视觉的典型消费级应用。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.2.2",
       "title": "聊天机器人",
       "content": "通过意图识别与对话管理生成回复，从规则模板发展到基于大模型的开放域对话。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.2.3",
       "title": "新闻推荐",
       "content": "根据用户历史行为构建兴趣画像，用协同过滤或深度模型对候选内容排序，实现个性化分发。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.2.4",
       "title": "在线翻译",
       "content": "从统计机器翻译到神经机器翻译，用编码器—解码器把源语言序列映射为目标语言序列。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.2.5",
       "title": "虚拟现实",
       "content": "VR 借助头显与传感设备构造沉浸式三维环境，AI 用于手势识别、眼动追踪与场景生成。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "1.3",
     "title": "AI学派",
     "lead": "看待智能的三条技术路线，至今仍在相互借鉴。",
     "concepts": [
      "AI三大学派"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "1.3.1",
       "title": "符号主义",
       "content": "认为智能源于符号操作，用逻辑、规则和知识库做推理，代表是专家系统与产生式系统。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.3.2",
       "title": "连接主义",
       "content": "认为智能源于神经元网络的连接，用数据训练权重，代表是人工神经网络与深度学习。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.3.3",
       "title": "行为主义",
       "content": "认为智能源于感知与动作的交互，强调在环境中试错与适应，代表是强化学习与进化计算。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.3.4",
       "title": "学派比较",
       "content": "符号主义可解释但难处理不确定性；连接主义拟合能力强但依赖数据；行为主义擅长序贯决策。三者正走向融合。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "1.4",
     "title": "人工智能定义",
     "lead": "从“像人一样思考/行动”到“理性地思考/行动”，学界逐渐形成共识。",
     "concepts": [
      "人工智能定义"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "1.4.1",
       "title": "概念解析",
       "content": "AI 是让机器模拟、延伸人的智能行为的技术与科学，包含感知、推理、学习、决策等能力。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.4.2",
       "title": "共识概念",
       "content": "以“感知—认知—决策—执行”的能力链条理解 AI，强调在具体任务中体现智能，而非追求全能。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "1.5",
     "title": "AI面临的机遇和挑战",
     "lead": "热潮之下既要看到机会，也要认清误区与挑战。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "1.5.1",
       "title": "认知误区",
       "content": "把 AI 神化为万能，或把“会聊天”等同于“有意识”；AI 仍是数据驱动的工具，能力有边界。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.5.2",
       "title": "面临的机遇",
       "content": "算力、数据与算法三重红利叠加，AI 在制造、医疗、教育、交通等行业降本增效。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.5.3",
       "title": "存在的挑战",
       "content": "数据隐私与安全、算法偏见、可解释性不足、就业结构调整，需要制度与技术共同应对。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.5.4",
       "title": "AI将成为公司的生命线",
       "content": "把 AI 当作基础设施而非单点工具，嵌入研发、生产、服务全流程，形成数据闭环。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.5.5",
       "title": "AI如何重新定义工作",
       "content": "重复性任务被自动化，人转向设计、审核与决策，需要掌握与 AI 协作的新技能。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "1.6",
     "title": "应具有的AI能力",
     "lead": "学好 AI 需要工具、编程、模型与业务四方面的能力。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "1.6.1",
       "title": "懂工具",
       "content": "熟练使用数据处理、可视化与深度学习框架等工具，把想法快速做成可运行的实验。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.6.2",
       "title": "懂编程",
       "content": "掌握 Python 等语言与数据结构、算法基础，能读懂并改写模型代码。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.6.3",
       "title": "懂模型",
       "content": "理解常见模型的原理、适用条件与评价方法，知道什么时候该用什么模型。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "1.6.4",
       "title": "懂业务",
       "content": "把业务问题转译为可计算的任务，明确指标与约束，让技术真正落地。",
       "concepts": [],
       "leaf": false
      }
     ]
    }
   ]
  },
  {
   "no": 2,
   "title": "感受AI",
   "learned": true,
   "intro": "用五类感知与认知应用建立直观感受：声音、图像、文本、生成与决策，分别对应不同的 AI 技术。",
   "sections": [
    {
     "no": "2.1",
     "title": "析音赏乐",
     "lead": "让机器听懂人说话，是语音技术的核心目标。",
     "concepts": [
      "AI典型应用",
      "语音识别"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "2.1.1",
       "title": "语音助手",
       "content": "把语音识别、自然语言理解与语音合成串成闭环，实现“听—懂—答—说”。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "2.1.2",
       "title": "语音识别",
       "content": "把声波转为文本：提取声学特征，用声学模型和语言模型联合解码，输出概率最大的文字序列。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "2.1.3",
       "title": "典型应用场景",
       "content": "语音输入、智能客服、会议转写、车载语音等，关键是嘈杂环境下的鲁棒性与实时性。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "2.2",
     "title": "别具慧眼",
     "lead": "计算机视觉让机器“看见”并理解图像内容。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "2.2.1",
       "title": "人脸识别",
       "content": "依次做人脸检测、关键点对齐、特征提取与比对，用特征相似度判断身份。",
       "concepts": [
        "人脸识别"
       ],
       "leaf": false
      },
      {
       "no": "2.2.2",
       "title": "行人识别",
       "content": "在图像或视频中定位行人并跟踪其轨迹，用于安防监控与自动驾驶感知。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "2.2.3",
       "title": "图像分类",
       "content": "为整张图像分配类别标签，是视觉任务的基础；早期用手工特征，现在以卷积网络为主。",
       "concepts": [
        "图像分类"
       ],
       "leaf": false
      },
      {
       "no": "2.2.4",
       "title": "典型应用场景",
       "content": "手机解锁、刷脸支付、智能安防、医学影像辅助诊断等。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "2.3",
     "title": "识文断字",
     "lead": "让机器读懂文字，并与人用自然语言交流。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "2.3.1",
       "title": "手写数据识别",
       "content": "把笔迹图像切分并识别为字符或数字，是模式识别的经典任务（如手写邮政编码）。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "2.3.2",
       "title": "问答系统",
       "content": "理解问题后从知识库或文档中检索、推理并生成答案，可分为检索式与生成式。",
       "concepts": [
        "问答系统"
       ],
       "leaf": false
      },
      {
       "no": "2.3.3",
       "title": "情感分析",
       "content": "判断文本的情感倾向（正/负/中性），常用词典规则或监督分类模型。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "2.3.4",
       "title": "典型应用场景",
       "content": "智能客服、舆情监测、作文批改、商品评论分析等。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "2.4",
     "title": "神来之笔",
     "lead": "生成式 AI 让机器不只是“判别”，还能“创作”。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "2.4.1",
       "title": "图像生成",
       "content": "学习数据分布，从随机噪声或条件出发生成新图像，代表方法有 GAN、扩散模型。",
       "concepts": [
        "图像生成"
       ],
       "leaf": false
      },
      {
       "no": "2.4.2",
       "title": "图像艺术",
       "content": "用风格迁移把名画风格迁移到照片，或用生成模型创作绘画、设计素材。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "2.4.3",
       "title": "典型应用场景",
       "content": "海报设计、老照片修复、游戏美术、虚拟试衣等。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "2.5",
     "title": "运筹帷幄",
     "lead": "在真实环境中感知状态、做出决策并执行动作。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "2.5.1",
       "title": "智能家居",
       "content": "通过传感器采集温湿度、光照等数据，联动空调、照明等设备实现自动控制。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "2.5.2",
       "title": "环境监控",
       "content": "用摄像头与传感器网络监测空气质量、火情、客流等，异常时自动告警。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "2.5.3",
       "title": "典型应用场景",
       "content": "智能楼宇、无人仓储、交通信号优化、农业大棚等。",
       "concepts": [],
       "leaf": false
      }
     ]
    }
   ]
  },
  {
   "no": 3,
   "title": "知识表示与推理",
   "learned": true,
   "intro": "符号主义的知识表示与推理：如何把知识写成机器能处理的形式，并据此推出新结论。",
   "sections": [
    {
     "no": "3.1",
     "title": "从AI符号主义说起",
     "lead": "从逻辑与规则出发，是 AI 最早的知识表示路线。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "3.1.1",
       "title": "命题逻辑",
       "content": "以命题为最小单位，用与、或、非、蕴含等联结词组合，靠真值表与推理规则判断真假。",
       "concepts": [
        "命题逻辑"
       ],
       "leaf": false
      },
      {
       "no": "3.1.2",
       "title": "一阶谓词逻辑",
       "content": "引入个体、谓词与量词（全称/存在），能表达“所有人都会死”这类带结构的知识。",
       "concepts": [
        "一阶谓词逻辑"
       ],
       "leaf": false
      },
      {
       "no": "3.1.3",
       "title": "产生式系统",
       "content": "由规则库（IF-THEN）、综合数据库和推理机组成，按匹配—冲突消解—执行循环正向推理。",
       "concepts": [
        "产生式系统"
       ],
       "leaf": false
      },
      {
       "no": "3.1.4",
       "title": "基于符号主义的知识表示瓶颈",
       "content": "知识需人工整理、规则组合爆炸、难以处理模糊与不确定信息，促使研究者转向统计学习。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "3.2",
     "title": "基于知识的表示方法",
     "lead": "知识工程时代：把人类知识组织成可复用的结构。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "3.2.1",
       "title": "人工智能的3个层次",
       "content": "可把 AI 分为计算智能（能算）、感知智能（能看会听）与认知智能（能理解会思考）三个层次。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "3.2.2",
       "title": "知识",
       "content": "知识是经过加工、结构化的事实与规律，可分为事实性知识、规则性知识与元知识。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "3.2.3",
       "title": "知识工程的诞生",
       "content": "把知识获取、表示与推理作为工程问题，构建专家系统，使知识成为独立于程序的资产。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "3.2.4",
       "title": "框架",
       "content": "以“框架—槽—值”描述典型情境（如“教室”），支持默认值与继承，便于结构化表达。",
       "concepts": [
        "框架表示"
       ],
       "leaf": false
      },
      {
       "no": "3.2.5",
       "title": "语义网络",
       "content": "用节点表示概念、有向边表示关系（is-a、has-a 等），可沿边做属性继承与推理。",
       "concepts": [
        "语义网络"
       ],
       "leaf": false
      },
      {
       "no": "3.2.6",
       "title": "语义Web",
       "content": "用 RDF、OWL 等标准给网页数据加语义标注，使机器能理解并跨站链接数据。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "3.3",
     "title": "知识图谱与知识库",
     "lead": "从语义网络走向规模化的知识图谱。",
     "concepts": [
      "知识图谱"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "3.3.1",
       "title": "问题的提出",
       "content": "网页数据海量但机器难以理解，需要一种统一的结构把分散的实体与关系连起来。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "3.3.2",
       "title": "基本思想",
       "content": "用“实体—关系—实体”三元组表示知识，实体和关系可带属性，形成大规模有向图。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "3.3.3",
       "title": "基本原理",
       "content": "通过实体识别、关系抽取、知识融合与质量评估构建图谱，支持查询、推理与可视化。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "3.3.4",
       "title": "知识图谱的分类",
       "content": "按范围分为通用图谱（开放域百科）与领域图谱（医疗、课程等）；按来源分开放与封闭。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "3.3.5",
       "title": "知识图谱应用场景",
       "content": "智能搜索、问答系统、个性化推荐、风险防控与辅助决策等。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "3.4",
     "title": "实验：构建基于知识图谱的问答程序",
     "lead": "把三元组图谱与自然语言问题接起来。",
     "concepts": [
      "知识图谱问答"
     ],
     "hasSubs": false,
     "items": [
      {
       "no": "3.4",
       "title": "实验：构建基于知识图谱的问答程序",
       "content": "用三元组搭一个小型领域图谱，把自然语言问题转成图上的查询并返回答案。",
       "concepts": [],
       "leaf": true
      }
     ]
    }
   ]
  },
  {
   "no": 4,
   "title": "搜索技术",
   "learned": true,
   "intro": "搜索是问题求解的核心手段：在状态空间里寻找从初始到目标的路径，从盲目搜索走向启发式搜索与群体智能优化。",
   "sections": [
    {
     "no": "4.1",
     "title": "搜索",
     "lead": "先把问题表示成状态空间，再谈怎么搜。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "4.1.1",
       "title": "什么是搜索",
       "content": "搜索是按一定策略在候选解空间中寻找满足目标约束的解的过程。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "4.1.2",
       "title": "状态空间表示法",
       "content": "用三元组（状态, 算符, 代价）描述问题；初始状态、目标条件与状态转移构成有向图。",
       "concepts": [
        "状态空间表示"
       ],
       "leaf": false
      },
      {
       "no": "4.1.3",
       "title": "状态空间的搜索策略",
       "content": "分盲目搜索（BFS、DFS）与启发式搜索（局部寻优、全局寻优），评价指标是完备性、最优性与时空开销。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "4.2",
     "title": "广度优先",
     "lead": "逐层扩展的广度优先搜索。",
     "concepts": [
      "广度优先搜索"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "4.2.1",
       "title": "广度优先搜索的基本思想",
       "content": "从初始节点起按深度逐层扩展，用队列（FIFO）保存待扩展节点，先入先出。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "4.2.2",
       "title": "广度优先搜索的过程",
       "content": "每次取出队首节点判断是否为目标，否则把其未访问子节点入队；能找步数最少的解，但空间开销大。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "4.3",
     "title": "深度优先",
     "lead": "一条路走到底的深度优先搜索。",
     "concepts": [
      "深度优先搜索"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "4.3.1",
       "title": "深度优先搜索的基本思想",
       "content": "用栈（LIFO）或递归，优先扩展最新生成的节点，一条分支走到底再回溯。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "4.3.2",
       "title": "深度优先搜索过程",
       "content": "内存占用小，但不保证最优，可能陷入深分支；常用深度限制或迭代加深改进。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "4.4",
     "title": "启发式搜索",
     "lead": "用启发信息引导搜索方向，是本章重点。",
     "concepts": [
      "启发式搜索"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "4.4.1",
       "title": "启发性信息与估价函数",
       "content": "估价函数 f(n)=g(n)+h(n)：g 为已付代价，h 为到目标的估计代价；h 越接近真实值，搜索越聚焦。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "4.4.2",
       "title": "局部寻优搜索",
       "content": "如爬山法、模拟退火，只看当前邻域里的更优解，速度快但易陷入局部最优。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "4.4.3",
       "title": "全局寻优搜索",
       "content": "A* 算法按 f 值扩展；当 h 可采纳（h≤h*）时保证最优，h 一致时首次扩展即最优。",
       "concepts": [
        "A*算法"
       ],
       "leaf": false
      }
     ]
    },
    {
     "no": "4.5",
     "title": "遗传算法",
     "lead": "模拟生物进化的群体随机优化。",
     "concepts": [
      "遗传算法"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "4.5.1",
       "title": "遗传算法的发展史",
       "content": "受达尔文进化论启发，20 世纪 60—70 年代由 Holland 等人系统提出。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "4.5.2",
       "title": "遗传算法的基本原理",
       "content": "把解编码为染色体，用选择、交叉、变异算子迭代进化，适应度高的个体更易留下后代。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "4.5.3",
       "title": "遗传算法的求解步骤",
       "content": "编码与初始化种群 → 计算适应度 → 选择 → 交叉 → 变异 → 判断终止条件，输出最优个体。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "4.6",
     "title": "微粒群算法",
     "lead": "模拟鸟群觅食的微粒群算法。",
     "concepts": [
      "粒子群算法"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "4.6.1",
       "title": "微粒群算法的基本概念及进化方程",
       "content": "每个粒子有位置与速度，按个体极值 pbest 与全局极值 gbest 更新速度与位置。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "4.6.2",
       "title": "标准微粒群算法流程",
       "content": "初始化粒子群 → 计算适应度 → 更新个体与全局极值 → 更新速度位置 → 迭代至收敛。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "4.6.3",
       "title": "微粒群算法的研究现状",
       "content": "在惯性权重、拓扑结构、离散化与混合算法等方向持续改进，用于函数优化与参数寻优。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "4.7",
     "title": "实验：粒子群优化算法",
     "lead": "用 PSO 求连续函数最小值。",
     "concepts": [],
     "hasSubs": false,
     "items": [
      {
       "no": "4.7",
       "title": "实验：粒子群优化算法",
       "content": "用 PSO 求解连续函数最小值，观察惯性权重与种群规模对收敛的影响。",
       "concepts": [],
       "leaf": true
      }
     ]
    }
   ]
  },
  {
   "no": 5,
   "title": "机器学习",
   "learned": true,
   "intro": "机器学习让机器从数据中归纳规律：模型、数据、学习方式与评估四个环节构成完整流程。",
   "sections": [
    {
     "no": "5.1",
     "title": "机器学习模型",
     "lead": "模型是输入到输出的映射，学习就是用数据调整参数。",
     "concepts": [
      "机器学习模型"
     ],
     "hasSubs": false,
     "items": [
      {
       "no": "5.1",
       "title": "机器学习模型",
       "content": "模型是输入到输出的映射（如线性模型、决策树、神经网络）；学习即用数据调整模型参数，使误差最小。",
       "concepts": [],
       "leaf": true
      }
     ]
    },
    {
     "no": "5.2",
     "title": "数据准备",
     "lead": "数据质量决定模型上限，划分与标注是第一步。",
     "concepts": [
      "数据准备"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "5.2.1",
       "title": "数据集划分",
       "content": "通常按比例分为训练集、验证集与测试集，测试集不参与训练与调参，用于估计泛化能力。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "5.2.2",
       "title": "数据标注",
       "content": "为样本打上类别或数值标签，可用人工标注、众包或半自动方法；标注一致性直接影响监督学习效果。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "5.3",
     "title": "学习方式",
     "lead": "按数据是否有标签，分为不同的学习范式。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "5.3.1",
       "title": "有监督学习",
       "content": "用带标签样本学习输入到输出的映射，分分类（离散标签）与回归（连续值），如 SVM、决策树。",
       "concepts": [
        "有监督学习"
       ],
       "leaf": false
      },
      {
       "no": "5.3.2",
       "title": "无监督学习",
       "content": "没有标签，靠数据内在结构做聚类（K-means）或降维（PCA）。",
       "concepts": [
        "无监督学习"
       ],
       "leaf": false
      },
      {
       "no": "5.3.3",
       "title": "概率图模型",
       "content": "用图表示变量间的条件依赖，如贝叶斯网络、隐马尔可夫模型，可做概率推断。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "5.3.4",
       "title": "集成学习",
       "content": "组合多个弱学习器提升泛化：Bagging 降方差（随机森林），Boosting 降偏差（AdaBoost、GBDT）。",
       "concepts": [
        "集成学习"
       ],
       "leaf": false
      }
     ]
    },
    {
     "no": "5.4",
     "title": "模型评估",
     "lead": "训练好不等于好用，需要用合适的指标评估。",
     "concepts": [
      "模型评估"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "5.4.1",
       "title": "泛化能力",
       "content": "模型在未见样本上的表现；误差可分解为偏差、方差与噪声，需在欠拟合与过拟合之间权衡。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "5.4.2",
       "title": "交叉验证",
       "content": "把数据分成 K 折轮流做验证集，取平均结果，降低单次划分带来的评估波动。",
       "concepts": [
        "交叉验证"
       ],
       "leaf": false
      },
      {
       "no": "5.4.3",
       "title": "混淆矩阵",
       "content": "以真正例、假正例、真反例、假反例统计预测结果，由此计算准确率、精确率、召回率与 F1。",
       "concepts": [
        "混淆矩阵"
       ],
       "leaf": false
      }
     ]
    },
    {
     "no": "5.5",
     "title": "实验：房价预测",
     "lead": "用回归模型预测房价，走通完整流程。",
     "concepts": [],
     "hasSubs": false,
     "items": [
      {
       "no": "5.5",
       "title": "实验：房价预测",
       "content": "用回归模型预测房价：特征工程、划分数据、训练模型并用 MAE/RMSE 评估。",
       "concepts": [],
       "leaf": true
      }
     ]
    }
   ]
  },
  {
   "no": 6,
   "title": "深度学习",
   "learned": true,
   "intro": "从感知机到卷积网络与强化学习：神经网络如何用数据自动学习特征表示。",
   "sections": [
    {
     "no": "6.1",
     "title": "深度学习概况",
     "lead": "先弄清深度学习是什么、从哪来、怎么分类。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "6.1.1",
       "title": "深度学习是什么",
       "content": "用多层神经网络自动学习数据的分层特征表示，减少人工特征工程。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.1.2",
       "title": "深度学习的前世今生",
       "content": "从 1943 年神经元模型、1958 年感知机，到 BP 算法、深度网络与近年的大模型。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.1.3",
       "title": "深度学习分类",
       "content": "按任务可分为判别式（分类、回归）与生成式（图像/文本生成）；按结构分前馈、卷积、循环等。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.1.4",
       "title": "深度学习的入门建议",
       "content": "先掌握线性代数与概率基础，再学 BP 与 CNN，配合框架动手复现经典实验。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "6.2",
     "title": "神经网络基础",
     "lead": "神经网络的基础结构、学习算法与训练技巧。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "6.2.1",
       "title": "人工神经网络模型",
       "content": "由神经元按层连接而成，每个神经元对输入加权求和后经激活函数输出非线性结果。",
       "concepts": [
        "神经网络基础"
       ],
       "leaf": false
      },
      {
       "no": "6.2.2",
       "title": "感知机学习算法",
       "content": "单层阈值单元，按误分类样本更新权重；只能解决线性可分问题（如 XOR 不可分）。",
       "concepts": [
        "感知机"
       ],
       "leaf": false
      },
      {
       "no": "6.2.3",
       "title": "多层前馈神经网络",
       "content": "加入隐含层与非线性激活，可逼近任意连续函数；输入层—隐层—输出层全连接。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.2.4",
       "title": "BP算法背后的数学",
       "content": "用链式法则求损失对每层权重的梯度，梯度下降沿负梯度方向更新参数。",
       "concepts": [
        "BP算法"
       ],
       "leaf": false
      },
      {
       "no": "6.2.5",
       "title": "误差反向传播法",
       "content": "前向计算输出与误差，再把误差逐层反传得到梯度并更新权重，迭代直至收敛。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.2.6",
       "title": "可视化MLP网络训练",
       "content": "通过可视化损失曲线、权重与决策边界，直观理解训练过程与过拟合。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "6.3",
     "title": "深度学习框架",
     "lead": "工欲善其事，先选好深度学习框架。",
     "concepts": [
      "深度学习框架"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "6.3.1",
       "title": "Matlab深度学习工具包",
       "content": "提供图形化与脚本接口，适合教学与快速原型验证。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.3.2",
       "title": "TensorFlow深度学习框架",
       "content": "Google 开源，计算图与静态/动态执行模式，生态完整，适合工业部署。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.3.3",
       "title": "PyTorch深度学习框架",
       "content": "Facebook 开源，动态计算图、调试直观，是当前研究的主流框架。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.3.4",
       "title": "其他构建方式",
       "content": "如 Keras 高层封装、PaddlePaddle、MindSpore 等国产框架，以及从零手写实现。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.3.5",
       "title": "体验手写数字识别",
       "content": "在 MNIST 上用几层网络完成训练与测试，熟悉数据加载、训练循环与评估流程。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "6.4",
     "title": "卷积神经网络及其应用",
     "lead": "卷积神经网络是图像任务的主力结构。",
     "concepts": [
      "卷积神经网络"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "6.4.1",
       "title": "卷积神经网络的功能组件",
       "content": "卷积层提取局部特征、池化层降维、激活函数引入非线性、全连接层完成分类。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.4.2",
       "title": "卷积神经网络的架构",
       "content": "典型结构为“卷积—池化”堆叠后接全连接（如 LeNet、AlexNet、ResNet），用权值共享减少参数。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.4.3",
       "title": "卷积神经网络识别CIFAR图像集",
       "content": "在 CIFAR-10 上训练 CNN 做 10 类图像分类，观察准确率与训练轮次、数据增强的关系。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "6.5",
     "title": "强化学习",
     "lead": "让智能体在环境中通过试错学习策略。",
     "concepts": [
      "强化学习"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "6.5.1",
       "title": "一个迷宫问题",
       "content": "智能体在迷宫中移动，到达出口获得正奖励，撞墙或绕路获得负奖励，目标是学会最优走法。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.5.2",
       "title": "强化学习问题的框架MDP",
       "content": "马尔可夫决策过程由状态、动作、转移概率、奖励与折扣因子组成，满足马尔可夫性。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.5.3",
       "title": "求解贝尔曼方程",
       "content": "值函数满足贝尔曼方程，可用值迭代、策略迭代或时序差分（Q-learning）求解。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.5.4",
       "title": "强化学习仿真环境",
       "content": "常用 OpenAI Gym 等环境提供标准接口，便于比较算法与复现实验。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "6.5.5",
       "title": "深度学习前景展望",
       "content": "深度强化学习、自监督与生成模型持续发展，同时面临可解释性、数据与算力成本等挑战。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "6.6",
     "title": "实验：利用卷积神经网络识别图像",
     "lead": "用框架搭 CNN 完成图像分类。",
     "concepts": [],
     "hasSubs": false,
     "items": [
      {
       "no": "6.6",
       "title": "实验：利用卷积神经网络识别图像",
       "content": "用框架搭建 CNN 完成图像分类，记录训练与测试准确率并分析误判。",
       "concepts": [],
       "leaf": true
      }
     ]
    }
   ]
  },
  {
   "no": 7,
   "title": "自然语言处理",
   "learned": true,
   "intro": "自然语言处理让机器理解与生成人类语言，通常按词法、句法、语义三个层次逐步深入。",
   "sections": [
    {
     "no": "7.1",
     "title": "词法分析",
     "lead": "词法分析是 NLP 的第一步：把句子切成词并标注词性。",
     "concepts": [
      "词法分析"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "7.1.1",
       "title": "词法分析概述",
       "content": "把连续文本切分为有意义的词元，并标注词性与实体，为后续句法、语义分析提供输入。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "7.1.2",
       "title": "基本分词方法",
       "content": "中文分词有基于词典的规则方法（正向/逆向最大匹配）与基于统计/序列标注的方法（HMM、CRF、BiLSTM）。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "7.1.3",
       "title": "词性标注",
       "content": "为每个词标注名词、动词等词性，常用隐马尔可夫模型或条件随机场。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "7.1.4",
       "title": "实体识别",
       "content": "识别文本中的人名、地名、机构名等命名实体，是信息抽取与知识图谱构建的基础。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "7.2",
     "title": "句法分析",
     "lead": "句法分析关注句子的结构：词与词如何组合成句。",
     "concepts": [
      "句法分析"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "7.2.1",
       "title": "句法分析概述",
       "content": "分析句子的语法结构，输出句法树（成分结构或依存关系）。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "7.2.2",
       "title": "自顶向下的句法分析",
       "content": "从起始符号出发，按文法规则不断推导展开，直到生成整个句子。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "7.2.3",
       "title": "自底向上的句法分析",
       "content": "从词出发逐步归约为短语和句子，常用移进—归约算法（如 CYK）。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "7.2.4",
       "title": "概率上下文无关文法",
       "content": "给每条文法规则赋予概率，用动态规划求概率最大的句法树（PCFG、CYK 算法）。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "7.3",
     "title": "语义分析",
     "lead": "语义分析关注“意思”：消歧、角色与含义。",
     "concepts": [
      "语义分析"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "7.3.1",
       "title": "语义分析概述",
       "content": "在句法结构之上理解词义、句义与意图，包括词义消歧、语义角色标注等任务。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "7.3.2",
       "title": "词义消歧",
       "content": "根据上下文确定多义词的具体义项，方法有基于词典、监督分类与上下文嵌入。",
       "concepts": [
        "词义消歧"
       ],
       "leaf": false
      },
      {
       "no": "7.3.3",
       "title": "语义角色标注",
       "content": "找出谓词及其论元（施事、受事、时间、地点等），说明“谁对谁做了什么”。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "7.4",
     "title": "实验：Python中文文本分析与可视化",
     "lead": "用 Python 对中文文本做分词、词频与主题分析。",
     "concepts": [],
     "hasSubs": false,
     "items": [
      {
       "no": "7.4",
       "title": "实验：Python中文文本分析与可视化",
       "content": "用 jieba 分词、词频统计、词云与 LDA 主题模型对中文文本做分析与可视化。",
       "concepts": [],
       "leaf": true
      }
     ]
    }
   ]
  },
  {
   "no": 8,
   "title": "智能控制技术",
   "learned": true,
   "intro": "智能控制把 AI 方法用于自动控制：在传统反馈控制基础上引入模糊推理、专家知识与神经网络。",
   "sections": [
    {
     "no": "8.1",
     "title": "自动控制系统",
     "lead": "先了解自动控制系统的基本组成与分类。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "8.1.1",
       "title": "概述",
       "content": "自动控制是在无人直接干预下，使被控对象按期望规律运行的技术。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "8.1.2",
       "title": "组成与工作原理",
       "content": "由给定输入、比较环节、控制器、执行机构、被控对象与检测反馈组成，通过误差反馈实现调节。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "8.1.3",
       "title": "分类",
       "content": "按结构分开环与闭环，按控制器类型分 PID、模糊、专家与神经网络控制等。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "8.2",
     "title": "模糊控制",
     "lead": "用语言规则处理不确定性，是智能控制的代表方法。",
     "concepts": [
      "模糊控制"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "8.2.1",
       "title": "模糊推理方法",
       "content": "把精确量模糊化为隶属度，按模糊规则做合成推理，再清晰化为精确输出（如 Mamdani 法）。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "8.2.2",
       "title": "模糊控制原理",
       "content": "模糊化 → 模糊推理 → 解模糊 → 作用于被控对象，核心是模糊规则库与隶属函数。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "8.2.3",
       "title": "模糊控制系统的设计",
       "content": "确定输入输出变量与论域、设计隶属函数、编写规则表、选择解模糊方法并仿真整定。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "8.2.4",
       "title": "自适应模糊控制",
       "content": "在线调整隶属函数或规则参数（如模糊 PID、神经网络模糊控制），适应对象变化。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "8.3",
     "title": "专家控制",
     "lead": "把领域专家的经验知识放进控制器。",
     "concepts": [
      "专家控制"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "8.3.1",
       "title": "原理",
       "content": "把专家经验写成规则库，由推理机根据实时数据匹配规则并给出控制决策。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "8.3.2",
       "title": "典型结构",
       "content": "由知识库、推理机、特征识别、控制决策与学习环节组成，可在线修正知识。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "8.3.3",
       "title": "实现方法",
       "content": "用产生式规则或框架表示知识，配合正向/反向推理；可与模糊控制、神经网络混合。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "8.4",
     "title": "神经网络控制",
     "lead": "用神经网络逼近控制律或被控对象模型。",
     "concepts": [
      "神经网络控制"
     ],
     "hasSubs": true,
     "items": [
      {
       "no": "8.4.1",
       "title": "类型",
       "content": "按作用分为神经网络监督控制、直接逆控制、自适应控制、内模控制与预测控制等。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "8.4.2",
       "title": "结构",
       "content": "神经网络作为控制器、辨识器或优化器嵌入控制回路，常与 PID、模糊控制结合。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "8.4.3",
       "title": "模型",
       "content": "常用 BP 网络、RBF 网络、CMAC 与卷积/循环网络，按对象动态特性选择结构。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "8.4.4",
       "title": "应用",
       "content": "用于机器人关节控制、电机调速、飞行器姿态控制与过程工业优化。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "8.4.5",
       "title": "发展趋势",
       "content": "深度强化学习控制、数据与机理融合建模、可解释与安全控制是主要方向。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "8.5",
     "title": "实验：利用智能音箱语音控制计算机的开关机",
     "lead": "用语音指令控制计算机开关机。",
     "concepts": [],
     "hasSubs": false,
     "items": [
      {
       "no": "8.5",
       "title": "实验：利用智能音箱语音控制计算机的开关机",
       "content": "用语音识别与脚本调用，把“开机/关机”语音指令转为系统命令，体验语音交互控制链路。",
       "concepts": [],
       "leaf": true
      }
     ]
    }
   ]
  },
  {
   "no": 9,
   "title": "工业机器人技术",
   "learned": false,
   "intro": "工业机器人与智能制造：AI 如何进入生产现场（本课程未学，供拓展了解）。",
   "sections": [
    {
     "no": "9.1",
     "title": "人工智能与工业4.0",
     "lead": "工业 4.0 背景下的智能制造体系。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "9.1.1",
       "title": "智能制造生态系统",
       "content": "由设备、网络、软件、数据与人员构成，强调全流程互联与协同。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "9.1.2",
       "title": "工业机器人",
       "content": "面向工业生产的多关节机械臂或移动机器人，可编程、可重复作业。",
       "concepts": [
        "工业机器人"
       ],
       "leaf": false
      },
      {
       "no": "9.1.3",
       "title": "智慧工厂",
       "content": "以数据驱动生产调度、质量检测与设备维护，实现柔性制造。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "9.1.4",
       "title": "工业智能化趋势",
       "content": "从单机自动化走向全厂互联、预测性维护与人机协作。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "9.2",
     "title": "工业机器人核心技术",
     "lead": "支撑工业机器人的四类核心技术。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "9.2.1",
       "title": "传感技术",
       "content": "视觉、力觉、触觉与位置传感器为机器人提供环境与自身状态信息。",
       "concepts": [
        "传感技术"
       ],
       "leaf": false
      },
      {
       "no": "9.2.2",
       "title": "芯片技术",
       "content": "专用运动控制芯片与 AI 加速芯片提升实时性与算力。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "9.2.3",
       "title": "智能控制技术",
       "content": "包括轨迹规划、力位混合控制与自适应控制，使机器人动作精准柔顺。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "9.2.4",
       "title": "多智能体调控技术",
       "content": "多台机器人或设备通过通信与协商协同完成任务，涉及任务分配与冲突消解。",
       "concepts": [
        "多智能体系统"
       ],
       "leaf": false
      }
     ]
    },
    {
     "no": "9.3",
     "title": "工业软件编程",
     "lead": "工业软件与编程方式。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "9.3.1",
       "title": "工业互联网架构",
       "content": "分为边缘层、平台层与应用层，负责数据采集、建模分析与业务应用。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "9.3.2",
       "title": "神经网络",
       "content": "用神经网络做设备故障诊断、质量预测与工艺参数优化。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "9.3.3",
       "title": "可视化学习",
       "content": "通过图形化编程与仿真界面降低机器人编程门槛。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "9.4",
     "title": "工业机器人产业链",
     "lead": "工业机器人产业链的构成。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "9.4.1",
       "title": "工业机器人研发设计",
       "content": "包括本体结构设计、控制系统与减速器等核心部件的研发。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "9.4.2",
       "title": "智能制造客户交互",
       "content": "面向客户的方案设计、系统集成与售后运维服务。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "9.4.3",
       "title": "工业机器人核心部件",
       "content": "减速器、伺服电机、控制器与传感器是成本与性能的关键。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "9.4.4",
       "title": "工业机器人供应链",
       "content": "上游零部件、中游本体与下游集成应用构成完整链条。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "9.5",
     "title": "工业机器人操作与维护",
     "lead": "机器人的日常操作与维护。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "9.5.1",
       "title": "工业机器人操作",
       "content": "示教编程、坐标设定、安全防护与运行监控是基本操作内容。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "9.5.2",
       "title": "工业机器人维护",
       "content": "定期检查、润滑保养、故障诊断与备件更换保障设备稳定运行。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "9.6",
     "title": "实验：工业机器人软件技术运维",
     "lead": "在仿真软件中完成运维演练。",
     "concepts": [],
     "hasSubs": false,
     "items": [
      {
       "no": "9.6",
       "title": "实验：工业机器人软件技术运维",
       "content": "通过仿真软件完成机器人程序配置、运行监控与常见故障处理。",
       "concepts": [],
       "leaf": true
      }
     ]
    }
   ]
  },
  {
   "no": 10,
   "title": "建筑智能化技术",
   "learned": false,
   "intro": "建筑智能化：把感知、控制与网络技术集成进建筑与城市（本课程未学，供拓展了解）。",
   "sections": [
    {
     "no": "10.1",
     "title": "智能建筑集成系统",
     "lead": "智能建筑的集成系统与城市级延伸。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "10.1.1",
       "title": "智能建筑云架构",
       "content": "以云平台汇聚楼宇数据，提供设备管理、能耗分析与增值服务。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "10.1.2",
       "title": "智慧工地",
       "content": "用传感器、视频与 BIM 对施工安全、进度与质量做实时监管。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "10.1.3",
       "title": "智能建筑",
       "content": "把建筑设备、信息系统与人员服务集成，实现安全、节能、舒适。",
       "concepts": [
        "智能建筑"
       ],
       "leaf": false
      },
      {
       "no": "10.1.4",
       "title": "智慧城市",
       "content": "在城市尺度整合交通、能源、政务等数据，提升治理与服务水平。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "10.2",
     "title": "建筑设备装置智能化",
     "lead": "建筑设备与工程机械的智能化。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "10.2.1",
       "title": "建筑装备智能化",
       "content": "空调、电梯、照明等设备具备感知与联网能力，可按需调节。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "10.2.2",
       "title": "工程机械智能化",
       "content": "工程机械加装传感与控制系统，实现远程监控、自动作业与故障预警。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "10.2.3",
       "title": "智能建筑3D打印",
       "content": "用 3D 打印技术制造建筑构件或整体建筑，缩短工期、减少浪费。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "10.3",
     "title": "建筑智能化应用系统",
     "lead": "智能建筑的六类应用系统。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "10.3.1",
       "title": "智能化集成系统",
       "content": "把各子系统接入统一平台，实现信息共享与联动控制。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "10.3.2",
       "title": "信息设施系统",
       "content": "包括综合布线、网络、通信与广播等基础设施。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "10.3.3",
       "title": "信息化应用系统",
       "content": "面向办公、物业、安防等业务的信息化管理软件。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "10.3.4",
       "title": "建筑设备管理系统",
       "content": "对暖通、给排水、电梯等机电设备做监控与节能管理。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "10.3.5",
       "title": "公共安全系统",
       "content": "包括火灾报警、视频监控、门禁与入侵报警等。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "10.3.6",
       "title": "机房工程",
       "content": "为信息设备提供供配电、空调、消防与机柜等运行环境。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "10.4",
     "title": "建筑智能化系统运维",
     "lead": "运维要求与典型楼宇智控系统。",
     "concepts": [],
     "hasSubs": true,
     "items": [
      {
       "no": "10.4.1",
       "title": "智能建筑的运维技术要求",
       "content": "强调标准化、数字化与预防性维护，保证系统长期稳定运行。",
       "concepts": [],
       "leaf": false
      },
      {
       "no": "10.4.2",
       "title": "Honeywell楼宇智控系统简介",
       "content": "以 EBI 等平台对楼宇机电设备做集中监控、联动与能耗管理。",
       "concepts": [
        "楼宇智控系统"
       ],
       "leaf": false
      },
      {
       "no": "10.4.3",
       "title": "建筑智能化的未来",
       "content": "向数字孪生、AI 节能优化与城市级互联方向发展。",
       "concepts": [],
       "leaf": false
      }
     ]
    },
    {
     "no": "10.5",
     "title": "实验：楼宇智控系统EBI的安装配置调试",
     "lead": "楼宇智控系统的安装配置调试。",
     "concepts": [],
     "hasSubs": false,
     "items": [
      {
       "no": "10.5",
       "title": "实验：楼宇智控系统EBI的安装配置调试",
       "content": "完成 EBI 软件安装、设备接入与监控画面配置，体验楼宇智控系统调试流程。",
       "concepts": [],
       "leaf": true
      }
     ]
    }
   ]
  }
 ]
};
