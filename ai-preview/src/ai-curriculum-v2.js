/* Authored AI foundations: child goals, bounded help, real replies and human choices. */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.AiCurriculumV2=factory();
})(globalThis,function(){
  'use strict';
  const curriculum={
  "curriculumId": "glacier-ai-foundations-v2",
  "categories": [
    {
      "id": "ai-discover",
      "title": "认识 AI",
      "orders": [
        1,
        2,
        3
      ],
      "goal": "知道AI是工具，看见它能帮忙的事，并知道人的责任。"
    },
    {
      "id": "ai-collaborate",
      "title": "表达与协作",
      "orders": [
        4,
        5,
        6
      ],
      "goal": "带着真实目的提要求，补充条件，并围绕同一任务继续说。"
    },
    {
      "id": "ai-try-check",
      "title": "一起做，也核验",
      "orders": [
        7,
        8,
        9
      ],
      "goal": "选择需要的帮助，回到材料找依据，亲手验证建议。"
    },
    {
      "id": "ai-create-explore",
      "title": "创造与探索",
      "orders": [
        10,
        11,
        12
      ],
      "goal": "保留自己的主意，考虑伙伴，主动完成一个小项目。"
    }
  ],
  "courses": [
    {
      "id": "ai-13",
      "curriculumId": "glacier-ai-foundations-v2",
      "subject": "ai",
      "worldId": "glacier",
      "parkIds": [
        "preschool"
      ],
      "order": 1,
      "title": "认识 AI 小帮手",
      "subtitle": "看见你给的话，和工具送回的回应。",
      "goal": "能指出自己给AI的话和AI的回应，并决定是否采用一个名字。",
      "description": "能指出自己给AI的话和AI的回应，并决定是否采用一个名字。",
      "categoryId": "ai-discover",
      "category": "认识 AI",
      "topic": "认识 AI",
      "duration": "15–20分钟",
      "contentVersion": 1,
      "coverArt": "assets/ai/foundations/tool.webp",
      "keywords": [
        "AI",
        "人工智能",
        "冰川",
        "认识 AI",
        "认识 AI 小帮手"
      ],
      "voiceIntro": "这一课，认识 人工智能 小帮手。看见你给的话，和工具送回的回应。",
      "teaching": [
        {
          "title": "谁在陪我，谁是工具",
          "text": "小北和雪芽是故事里的学习伙伴。人工智能是人做出来的电脑工具，不是藏在里面的小朋友。",
          "visual": "ai-tool",
          "conceptDiagram": [
            "小北雪芽：故事里的伙伴",
            "人工智能：人做出来的工具",
            "我：给任务，也作选择"
          ]
        },
        {
          "title": "大模型在工具家族里",
          "text": "大模型是人工智能里的一类。人们先用很多材料训练它，它再根据这次收到的内容给出回应。",
          "visual": "ai-tool",
          "conceptDiagram": [
            "人工智能有不同的本领",
            "大模型是其中的一类",
            "这次的输入，带来这次的回应"
          ]
        },
        {
          "title": "会说得顺，也可能说错",
          "text": "有的模型擅长写话，有的还能处理图片或声音。本领并不全一样，说得顺也可能说错。",
          "visual": "roles",
          "conceptDiagram": [
            "不同工具，本领不同",
            "说得流畅，也要核对",
            "我和家人作最后判断"
          ]
        }
      ],
      "teachingSkippable": true,
      "stages": [
        {
          "type": "plan",
          "title": "选一件要起名的物品",
          "instruction": "选一件课程物品，请人工智能帮它想个新名字。",
          "scene": "ai-tool",
          "choices": [
            {
              "id": "hat",
              "label": "红帽子",
              "image": "assets/preschool/bay-actions/red-hat.webp",
              "requestText": "给一顶红帽子起名字"
            },
            {
              "id": "cup",
              "label": "小杯子",
              "image": "assets/preschool/props/cup.webp",
              "requestText": "给一只课程小杯子起名字"
            },
            {
              "id": "house",
              "label": "小冰屋",
              "image": "assets/ai/ice-house.webp",
              "requestText": "给一座故事里的小冰屋起名字"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-13-stage-1"
        },
        {
          "type": "live",
          "title": "请工具想一个名字",
          "instruction": "看看这次要发的话，核对后再请人工智能帮忙。",
          "scene": "ai-tool",
          "prompt": "请按孩子选的课程物品，想一个不超过六个汉字的有趣名字，只给一个名字。不询问真实个人信息，不评价孩子。",
          "conditionStageIds": [
            "ai-13-stage-1"
          ],
          "contextStageIds": [],
          "requiresImage": false,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "你发了什么？工具回应了什么？",
          "observationPrompt": "能否区分自己的请求和真实返回内容，不要求名字必须好听。",
          "rehearsal": "案例演练，非本次实时结果：课程杯子可以叫作“暖暖杯”。这只是起名例子。",
          "suggestedMinutes": 2,
          "id": "ai-13-stage-2"
        },
        {
          "type": "review",
          "title": "找到输入和回应",
          "instruction": "请家长读出刚才的话，指指哪边是你给的，哪边是工具回的。",
          "scene": "ai-tool",
          "sourceStageIds": [
            "ai-13-stage-2"
          ],
          "choices": [
            {
              "id": "noticed",
              "label": "我找到两边的话了",
              "image": "assets/ai/foundations/tool.webp",
              "requestText": "我找到两边的话了"
            },
            {
              "id": "together",
              "label": "请家人再带我看一次",
              "image": "assets/ai/foundations/roles.webp",
              "requestText": "请家人再带我看一次"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-13-stage-1"
          ],
          "id": "ai-13-stage-3"
        },
        {
          "type": "plan",
          "title": "名字由你决定",
          "instruction": "可以用工具的名字，也可以自己想一个，喜欢哪种由你决定。",
          "scene": "roles",
          "choices": [
            {
              "id": "keep",
              "label": "我想采用",
              "image": "assets/ai/foundations/cooperate.webp",
              "requestText": "我想采用"
            },
            {
              "id": "own",
              "label": "我有自己的想法",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "我有自己的想法"
            },
            {
              "id": "check",
              "label": "还想一起看看",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "还想一起看看"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": true,
          "suggestedMinutes": 2,
          "id": "ai-13-stage-4"
        },
        {
          "type": "reflect",
          "title": "做一张自己的名字卡",
          "instruction": "把选好的名字说给家人听，或请家人写在纸卡上。",
          "scene": "workshop",
          "homeActivity": "用纸卡画出课程物品，留下最终名字。指出名字由谁决定、卡片由谁做。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 4,
          "id": "ai-13-stage-5"
        }
      ],
      "maxCalls": 2,
      "assessmentMode": "exploration",
      "trainingMode": "none",
      "actualTraining": false,
      "mission": "给一件课程物品做一张名字卡。",
      "artifact": "一张我最后选定名字的物品卡。",
      "childOutcomes": [
        "指出输入与实际回应各一次",
        "自己选择保留或另起名字",
        "说明AI没有亲手做纸卡"
      ]
    },
    {
      "id": "ai-14",
      "curriculumId": "glacier-ai-foundations-v2",
      "subject": "ai",
      "worldId": "glacier",
      "parkIds": [
        "preschool"
      ],
      "order": 2,
      "title": "它能帮我做什么",
      "subtitle": "听一点本领发展的故事，再试一种真实帮助。",
      "goal": "听过不同AI方法的小故事，能为一个实际需要选择帮助并说出是否有用。",
      "description": "听过不同AI方法的小故事，能为一个实际需要选择帮助并说出是否有用。",
      "categoryId": "ai-discover",
      "category": "认识 AI",
      "topic": "认识 AI",
      "duration": "15–20分钟",
      "contentVersion": 1,
      "coverArt": "assets/ai/covers/ai-10.webp",
      "keywords": [
        "AI",
        "人工智能",
        "冰川",
        "认识 AI",
        "它能帮我做什么"
      ],
      "voiceIntro": "这一课，它能帮我做什么。听一点本领发展的故事，再试一种真实帮助。",
      "teaching": [
        {
          "title": "先听规则的故事",
          "text": "有些人工智能用人写好的规则处理问题。按规则做事的普通程序，却不一定都是人工智能。",
          "visual": "roles",
          "conceptDiagram": [
            "人先写好处理规则",
            "工具处理特定问题",
            "规则方法今天仍在"
          ]
        },
        {
          "title": "还有从例子学规律的办法",
          "text": "有些办法让电脑先从许多例子里找规律。图上只是示意，本课提问并不会重新训练它。",
          "visual": "training",
          "conceptDiagram": [
            "制作前准备许多例子",
            "训练时从例子找规律",
            "今天提问是在使用"
          ]
        },
        {
          "title": "如今也能生成不同内容",
          "text": "现在有些大模型会生成文字，有些还能处理图片和声音。不同办法仍会一起用，旧办法没有全消失。",
          "visual": "ai-tool",
          "conceptDiagram": [
            "有的生成文字",
            "有的处理图片或声音",
            "不同方法可以一起用"
          ]
        }
      ],
      "teachingSkippable": true,
      "stages": [
        {
          "type": "plan",
          "title": "我今天需要哪种帮助",
          "instruction": "选一件想做的小事，或者请家人记下你自己的需要。",
          "scene": "ai-tool",
          "choices": [
            {
              "id": "explain",
              "label": "介绍靴子的用途",
              "image": "assets/preschool/props/boots.webp",
              "requestText": "请用一句话给虚构小伙伴介绍靴子通常有什么用"
            },
            {
              "id": "thanks",
              "label": "把谢谢说得亲切",
              "image": "assets/ai/foundations/roles.webp",
              "requestText": "请把“谢谢你”换成一句亲切的短话"
            },
            {
              "id": "game",
              "label": "想个桌边小游戏",
              "image": "assets/ai/covers/ai-05.webp",
              "requestText": "请给两位虚构伙伴想一个安静的桌边小游戏，只用纸和铅笔"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-14-stage-1"
        },
        {
          "type": "live",
          "title": "试一种真实本领",
          "instruction": "只把选好的小任务交给工具，不用告诉它家里的事情。",
          "scene": "ai-tool",
          "prompt": "请完成孩子选择的小任务，只回应一到两句简短普通话。若任务不清楚，问一个简短问题，不编造家庭情况，不给孩子评分。",
          "conditionStageIds": [
            "ai-14-stage-1"
          ],
          "contextStageIds": [],
          "requiresImage": false,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "这份回应和你要做的事有关吗？",
          "observationPrompt": "以孩子实际选择的任务为准，不要求所有功能都调用。",
          "rehearsal": "案例演练，非本次实时结果：如果要表达感谢，可以说“谢谢你陪我一起玩”。",
          "suggestedMinutes": 2,
          "id": "ai-14-stage-2"
        },
        {
          "type": "review",
          "title": "这次帮上什么忙",
          "instruction": "请家人读一遍真实回应，看看它能不能用于你的小任务。",
          "scene": "cooperate",
          "sourceStageIds": [
            "ai-14-stage-2"
          ],
          "choices": [
            {
              "id": "useful",
              "label": "有一句可以用",
              "image": "assets/ai/foundations/cooperate.webp",
              "requestText": "有一句可以用"
            },
            {
              "id": "not-yet",
              "label": "还没有帮上忙",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "还没有帮上忙"
            },
            {
              "id": "my-way",
              "label": "我先自己做",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "我先自己做"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-14-stage-1"
          ],
          "id": "ai-14-stage-3"
        },
        {
          "type": "reflect",
          "title": "把帮助用一次",
          "instruction": "把选中的一句话说出来，或亲手试试那个游戏点子。",
          "scene": "workshop",
          "homeActivity": "介绍靴子的用途、表达一句感谢，或按建议试一轮纸笔小游戏。可以不用建议，说明自己的做法。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-14-stage-4"
        },
        {
          "type": "reflect",
          "title": "换个需要，还能怎么问",
          "instruction": "说一个你以后可能需要帮助的小问题，先不用继续调用。",
          "scene": "roles",
          "homeActivity": "家长记录一个孩子主动提出的新需要，不要求背出功能名称。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-14-stage-5"
        }
      ],
      "maxCalls": 2,
      "assessmentMode": "exploration",
      "trainingMode": "none",
      "actualTraining": false,
      "mission": "挑一个小需要，借工具帮一次，再自己用一用。",
      "artifact": "一句用得上的话，或一个亲手试过的小玩法。",
      "childOutcomes": [
        "听过规则、例子与生成的三段故事，不考年份或术语",
        "选出一个自己的目的",
        "指出回应中有用或不合适的一处",
        "把帮助实际用一次或说明自己做的选择"
      ]
    },
    {
      "id": "ai-15",
      "curriculumId": "glacier-ai-foundations-v2",
      "subject": "ai",
      "worldId": "glacier",
      "parkIds": [
        "preschool"
      ],
      "order": 3,
      "title": "我和 AI 各做什么",
      "subtitle": "工具给点子，目的和行动由人负责。",
      "goal": "能区分AI提建议、孩子作选择和成人把关，并亲手完成一件事。",
      "description": "能区分AI提建议、孩子作选择和成人把关，并亲手完成一件事。",
      "categoryId": "ai-discover",
      "category": "认识 AI",
      "topic": "认识 AI",
      "duration": "15–20分钟",
      "contentVersion": 1,
      "coverArt": "assets/ai/foundations/roles.webp",
      "keywords": [
        "AI",
        "人工智能",
        "冰川",
        "认识 AI",
        "我和 AI 各做什么"
      ],
      "voiceIntro": "这一课，我和 人工智能 各做什么。工具给点子，目的和行动由人负责。",
      "teaching": [
        {
          "title": "人来设计，也来作决定",
          "text": "人们设计工具、选择例子，再示范和改进。你决定请它做什么，收到回应以后还要由人检查。",
          "visual": "roles",
          "conceptDiagram": [
            "人设计工具，也会改进",
            "孩子决定要做什么",
            "人核对回应并作选择"
          ]
        },
        {
          "title": "家人陪你一起用",
          "text": "自己的姓名、住址和学校不用发给工具。要不要采用建议，也可以和家人一起商量。",
          "visual": "roles",
          "conceptDiagram": [
            "只说必要的课程材料",
            "个人资料先不发",
            "请家长陪我一起用"
          ]
        }
      ],
      "teachingSkippable": true,
      "stages": [
        {
          "type": "plan",
          "title": "给玩具选个聚会内容",
          "instruction": "选一两样想和玩具做的活动，先把目的告诉工具。",
          "scene": "roles",
          "choices": [
            {
              "id": "read",
              "label": "一起看绘本",
              "image": "assets/preschool/props/book.webp",
              "requestText": "聚会想一起看绘本"
            },
            {
              "id": "draw",
              "label": "一起画画",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "聚会想一起画画"
            },
            {
              "id": "build",
              "label": "一起搭积木",
              "image": "assets/ai/materials-friend-b.webp",
              "requestText": "聚会想一起搭积木"
            }
          ],
          "allowCustom": true,
          "maxSelections": 2,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-15-stage-1"
        },
        {
          "type": "live",
          "title": "请 AI 提两种安排",
          "instruction": "把课程活动交给工具，请它给候选，不让它替你决定。",
          "scene": "roles",
          "prompt": "为虚构玩具的小聚会，只围绕孩子明确选的活动给两种简单安排，每种一句。如果选了两项，可以给不同次序；如果只有一项，就给开展这同一活动的两种办法，不擅自增加别的活动。材料只有绘本、纸笔和木积木，不要求上传家庭信息，不替孩子作最后选择。",
          "conditionStageIds": [
            "ai-15-stage-1"
          ],
          "contextStageIds": [],
          "requiresImage": false,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "你想采用哪种，或者想自己另排一种？",
          "observationPrompt": "能否把工具建议当候选，不把建议当命令。",
          "rehearsal": "案例演练，非本次实时结果：一种是先看书再画画，也可以先画画再搭积木。",
          "suggestedMinutes": 2,
          "id": "ai-15-stage-2"
        },
        {
          "type": "review",
          "title": "这件事谁来做",
          "instruction": "看着刚才的建议，说说选次序、拿材料和检查场地分别由谁做。",
          "scene": "roles",
          "sourceStageIds": [
            "ai-15-stage-2"
          ],
          "choices": [
            {
              "id": "human",
              "label": "我来选，也来动手",
              "image": "assets/ai/foundations/roles.webp",
              "requestText": "我来选，也来动手"
            },
            {
              "id": "adult",
              "label": "请家人一起检查",
              "image": "assets/ai/foundations/cooperate.webp",
              "requestText": "请家人一起检查"
            },
            {
              "id": "ask",
              "label": "这一步还需要说明",
              "image": "assets/ai/foundations/tool.webp",
              "requestText": "这一步还需要说明"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-15-stage-1"
          ],
          "id": "ai-15-stage-3"
        },
        {
          "type": "reflect",
          "title": "自己摆好聚会材料",
          "instruction": "先决定一种次序，再亲手拿好一件材料，工具不能代你去拿。",
          "scene": "workshop",
          "homeActivity": "在成人陪伴下用现有纸笔、绘本或积木摆好活动，允许改变AI建议。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-15-stage-4"
        },
        {
          "type": "reflect",
          "title": "说出你负责的一件事",
          "instruction": "告诉小北，你决定了什么，工具又帮了哪一步。",
          "scene": "roles",
          "homeActivity": "孩子指出一项自己的选择或行动；家长可代记，不考术语。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-15-stage-5"
        }
      ],
      "maxCalls": 2,
      "assessmentMode": "exploration",
      "trainingMode": "none",
      "actualTraining": false,
      "mission": "给玩具办个小聚会，我来选次序、摆材料。",
      "artifact": "我选定的一份聚会安排和摆好的材料。",
      "childOutcomes": [
        "说出AI提供了一项候选",
        "作出自己的选择",
        "亲手完成一件AI不能替做的事"
      ]
    },
    {
      "id": "ai-16",
      "curriculumId": "glacier-ai-foundations-v2",
      "subject": "ai",
      "worldId": "glacier",
      "parkIds": [
        "preschool"
      ],
      "order": 4,
      "title": "把我要做的事说清楚",
      "subtitle": "为了写好邀请，先告诉工具自己的目的。",
      "goal": "能把邀请对象和活动组成明确请求，并检查回应是否符合目的。",
      "description": "能把邀请对象和活动组成明确请求，并检查回应是否符合目的。",
      "categoryId": "ai-collaborate",
      "category": "表达与协作",
      "topic": "表达与协作",
      "duration": "15–20分钟",
      "contentVersion": 2,
      "coverArt": "assets/ai/covers/ai-05.webp",
      "keywords": [
        "AI",
        "人工智能",
        "冰川",
        "表达与协作",
        "把我要做的事说清楚"
      ],
      "voiceIntro": "这一课，把我要做的事说清楚。为了写好邀请，先告诉工具自己的目的。",
      "teaching": [
        {
          "title": "先想我要完成什么",
          "text": "要请工具帮忙，先想自己要做什么。今天要做一张邀请卡，不只是随便说一句你好。",
          "visual": "cooperate"
        },
        {
          "title": "把重要的事告诉它",
          "text": "你可以点图卡，也可以说一句。把邀请谁、一起做什么说清楚，家人可以帮你记下来。",
          "visual": "cooperate"
        }
      ],
      "teachingSkippable": true,
      "stages": [
        {
          "type": "plan",
          "title": "我想邀请谁",
          "instruction": "想邀请谁？用自己的话说一说，图卡可以帮你想。",
          "scene": "story",
          "choices": [
            {
              "id": "seal",
              "label": "小海豹",
              "image": "assets/ai/seal.webp",
              "requestText": "邀请对象是虚构的小海豹"
            },
            {
              "id": "bear",
              "label": "小北",
              "image": "assets/ai/xiaobei.webp",
              "requestText": "邀请对象是故事伙伴小北"
            },
            {
              "id": "fox",
              "label": "雪芽",
              "image": "assets/ai/xueya.webp",
              "requestText": "邀请对象是故事伙伴雪芽"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-16-stage-1",
          "voiceInstruction": "想邀请谁？用自己的话说一说，图卡可以帮你想。",
          "voiceKey": "ai-16-stage-1:expression-v2",
          "requireOwnWords": true,
          "customPrompt": "留下我自己的话",
          "selectionHelp": "用自己的话说想邀请谁。可以先看图卡，不必照读图卡的名字。",
          "reflectionPrompt": "想邀请谁？请家人原样记下你的话。"
        },
        {
          "type": "plan",
          "title": "一起做哪件事",
          "instruction": "想一起做什么？自己说一句，也可以分两句说。",
          "scene": "cooperate",
          "choices": [
            {
              "id": "draw",
              "label": "一起画画",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "想邀请对方一起画画"
            },
            {
              "id": "puzzle",
              "label": "一起玩拼图",
              "image": "assets/ai/covers/ai-05.webp",
              "requestText": "想邀请对方一起玩拼图"
            },
            {
              "id": "read",
              "label": "一起看绘本",
              "image": "assets/preschool/props/book.webp",
              "requestText": "想邀请对方一起看绘本"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-16-stage-2",
          "voiceInstruction": "想一起做什么？自己说一句，也可以分两句说。",
          "voiceKey": "ai-16-stage-2:expression-v2",
          "requireOwnWords": true,
          "customPrompt": "留下我自己的话",
          "selectionHelp": "自己说清想一起做的事，也可以说请工具帮你写怎样的邀请。",
          "reflectionPrompt": "想一起做什么？也可以分两句说。"
        },
        {
          "type": "live",
          "title": "把目的说清楚再提交",
          "instruction": "可以画一画，再核对自己的话，请工具帮你写邀请。",
          "scene": "cooperate",
          "prompt": "根据孩子自己说明的邀请对象和活动，给一句简短友好的邀请。图卡只帮助构思，不代替孩子的原话；不加真实姓名、地址或约定。如果本次附有孩子确认的黑白草图，只把实际线条当观察材料，不从黑白图猜真实颜色；颜色只用孩子明确说明的信息。图中意图以孩子自己的解释为准，看不清或信息不足时只问一个简短开放问题，不强迫先猜，也不为了练习制造误解。不按画得像不像、是否识别成功给孩子评分，不声称生成了图片。",
          "conditionStageIds": [
            "ai-16-stage-1",
            "ai-16-stage-2"
          ],
          "contextStageIds": [],
          "requiresImage": false,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "邀请说出你要请谁、一起做什么了吗？如果工具理解的画不对，可以怎样解释？",
          "observationPrompt": "观察孩子能否用自己的话说明目的、解释一处图意，并核对实际回应；原样代输入与成人代想分开记录，不按识图成功评分。",
          "rehearsal": "案例演练，非本次实时结果：小海豹，一起来画画吧！",
          "suggestedMinutes": 2,
          "id": "ai-16-stage-3",
          "expressionInput": true,
          "voiceInstruction": "可以画一画，再核对自己的话，请工具帮你写邀请。",
          "voiceKey": "ai-16-stage-3:expression-v2",
          "sketch": {
            "enabled": true
          },
          "requestHelp": "前面确认过的原话会带上，可以再补一句；画不画由你决定。只发送本步预览并确认的草图。",
          "requestPlaceholder": "还有要补充给工具的话吗？（选填）"
        },
        {
          "type": "review",
          "title": "邀请说出了我的意思吗",
          "instruction": "对照自己的话和画，看看邀请有没有说出你的意思。",
          "scene": "cooperate",
          "sourceStageIds": [
            "ai-16-stage-3"
          ],
          "choices": [
            {
              "id": "keep",
              "label": "我想采用",
              "image": "assets/ai/foundations/cooperate.webp",
              "requestText": "我想采用"
            },
            {
              "id": "own",
              "label": "我有自己的想法",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "我有自己的想法"
            },
            {
              "id": "check",
              "label": "还想一起看看",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "还想一起看看"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-16-stage-1",
            "ai-16-stage-2"
          ],
          "reflectionPrompt": "这份想法先留本机；可以说明哪里表达对了、哪里还要解释。",
          "id": "ai-16-stage-4",
          "voiceInstruction": "对照自己的话和画，看看邀请有没有说出你的意思。",
          "voiceKey": "ai-16-stage-4:expression-v2"
        },
        {
          "type": "reflect",
          "title": "完成我的邀请卡",
          "instruction": "把最后决定的一句话说出来，或写在自己画的卡片上。",
          "scene": "workshop",
          "homeActivity": "邀请卡只用于课程角色或家人线下扮演，不发送真实联系信息。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 4,
          "id": "ai-16-stage-5"
        }
      ],
      "maxCalls": 2,
      "assessmentMode": "exploration",
      "trainingMode": "none",
      "actualTraining": false,
      "mission": "给一个故事伙伴做张邀请卡。",
      "artifact": "一张说清邀请谁、做什么的小邀请卡。",
      "childOutcomes": [
        "用自己的话提出邀请对象或活动，不要求一次说成完整长句",
        "需要时解释一处自己的画意，或补一句重要信息",
        "对照真实回应指出符合原意或还需澄清的一处"
      ]
    },
    {
      "id": "ai-17",
      "curriculumId": "glacier-ai-foundations-v2",
      "subject": "ai",
      "worldId": "glacier",
      "parkIds": [
        "preschool"
      ],
      "order": 5,
      "title": "加一条真正需要的条件",
      "subtitle": "让活动点子更合适，试着补充你的需要。",
      "goal": "能增加一条真实条件，并检查第二次回应是否保留原目的和新需要。",
      "description": "能增加一条真实条件，并检查第二次回应是否保留原目的和新需要。",
      "categoryId": "ai-collaborate",
      "category": "表达与协作",
      "topic": "表达与协作",
      "duration": "15–20分钟",
      "contentVersion": 2,
      "coverArt": "assets/ai/covers/ai-11.webp",
      "keywords": [
        "AI",
        "人工智能",
        "冰川",
        "表达与协作",
        "加一条真正需要的条件"
      ],
      "voiceIntro": "这一课，加一条真正需要的条件。让活动点子更合适，试着补充你的需要。",
      "teaching": [
        {
          "title": "同一件事，也有不同需要",
          "text": "都是想一起玩，有人想安静，有人想轮流。重要的需要要说出来，工具不能替你猜。",
          "visual": "cooperate"
        },
        {
          "title": "补条件，不是一定要挑错",
          "text": "先听一次回应，再加一条真的需要。如果原来的点子已经合适，也可以请它保留。",
          "visual": "cooperate"
        }
      ],
      "teachingSkippable": true,
      "stages": [
        {
          "type": "plan",
          "title": "先选活动的方向",
          "instruction": "先说你想做的活动，图卡只帮你想，不替你说。",
          "scene": "cooperate",
          "choices": [
            {
              "id": "draw",
              "label": "画画小活动",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "想给两个虚构伙伴安排一个桌边画画活动"
            },
            {
              "id": "blocks",
              "label": "积木小活动",
              "image": "assets/ai/materials-friend-b.webp",
              "requestText": "想给两个虚构伙伴安排一个桌边积木活动"
            },
            {
              "id": "paper",
              "label": "纸卡小活动",
              "image": "assets/ai/paper.webp",
              "requestText": "想给两个虚构伙伴安排一个纸卡小活动"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-17-stage-1",
          "voiceInstruction": "先说你想做的活动，图卡只帮你想，不替你说。",
          "voiceKey": "ai-17-stage-1:expression-v2",
          "requireOwnWords": true,
          "customPrompt": "留下我自己的话",
          "selectionHelp": "先说你想做的桌边活动。需要时看图卡，最后留下自己的说法。",
          "reflectionPrompt": "这次想做什么活动？请家人只记原话。"
        },
        {
          "type": "live",
          "title": "先听一个候选",
          "instruction": "这次目的已经说清楚，先听听工具会怎样建议。",
          "scene": "cooperate",
          "prompt": "按孩子自己提出的活动方向，给两个虚构伙伴一个容易试玩的桌边点子，只用纸笔或木积木，两句以内。只采用孩子确认的原话，不用系统图卡替孩子补出未表达的意图，不替孩子决定或评分。",
          "conditionStageIds": [
            "ai-17-stage-1"
          ],
          "contextStageIds": [],
          "requiresImage": false,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "你愿意试哪一部分？还需要补充什么？",
          "observationPrompt": "第一次回应可能已经好用，不把它安排成必错样例。",
          "rehearsal": "案例演练，非本次实时结果：两个人轮流在纸上添一笔，一起画出小冰屋。",
          "suggestedMinutes": 2,
          "id": "ai-17-stage-2",
          "expressionInput": true
        },
        {
          "type": "plan",
          "title": "补一条自己的需要",
          "contextPlanIds": [
            "ai-17-stage-1"
          ],
          "selectionHelp": "看看原来想做的事，自己补一句重要需要；原来已经合适也可以说明想保留什么。两条要求冲突时，由你决定改哪条。",
          "instruction": "自己补一句重要的需要，想不出来时可以看看图卡。",
          "scene": "roles",
          "choices": [
            {
              "id": "quiet",
              "label": "声音轻一点",
              "image": "assets/preschool/props/book.webp",
              "requestText": "这次需要安静，不跑跳、不制造大声音"
            },
            {
              "id": "turns",
              "label": "两个人轮流玩",
              "image": "assets/ai/materials-friend-c.webp",
              "requestText": "两个伙伴要轮流使用同一份材料"
            },
            {
              "id": "paper-only",
              "label": "只用纸和铅笔",
              "image": "assets/ai/paper.webp",
              "requestText": "这次只有纸和铅笔，不能增加其它材料"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-17-stage-3",
          "voiceInstruction": "自己补一句重要的需要，想不出来时可以看看图卡。",
          "voiceKey": "ai-17-stage-3:expression-v2",
          "requireOwnWords": true,
          "customPrompt": "留下我自己的话",
          "reflectionPrompt": "还有什么要告诉工具？用自己的说法补一句。"
        },
        {
          "type": "live",
          "title": "带着新条件继续问",
          "instruction": "保留原来的活动目的，再把新需要一起交给工具。",
          "scene": "cooperate",
          "prompt": "沿用本轮真实前文和孩子自己提出的原目的，按孩子本次补充的原话调整建议；原建议若已符合，就说明可以保留。图卡不代替孩子表达。若新条件与原目的不能同时满足，明确指出两条的冲突，只问孩子想保留或改哪条，不默默换活动或增加材料。给两句以内的具体做法或简短澄清问题，不评价孩子高低。",
          "conditionStageIds": [
            "ai-17-stage-1",
            "ai-17-stage-3"
          ],
          "contextStageIds": [
            "ai-17-stage-2"
          ],
          "requiresImage": false,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "新条件有没有被照顾？原来想做的事还在吗？",
          "observationPrompt": "允许第二次建议与第一次相近，不把变化多少当作成绩。",
          "rehearsal": "案例演练，非本次实时结果：如果只有纸和铅笔，就轮流在同一张纸上添画。",
          "suggestedMinutes": 2,
          "id": "ai-17-stage-4",
          "expressionInput": true
        },
        {
          "type": "review",
          "title": "新需要被听见了吗",
          "instruction": "把新条件卡和两次回应放在一起，指出符合或还要改的地方。",
          "scene": "cooperate",
          "sourceStageIds": [
            "ai-17-stage-2",
            "ai-17-stage-4"
          ],
          "choices": [
            {
              "id": "fits",
              "label": "照顾到我的需要了",
              "image": "assets/ai/foundations/cooperate.webp",
              "requestText": "照顾到我的需要了"
            },
            {
              "id": "keep",
              "label": "原来的也合适",
              "image": "assets/ai/foundations/tool.webp",
              "requestText": "原来的也合适"
            },
            {
              "id": "not-yet",
              "label": "还要一起想一想",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "还要一起想一想"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-17-stage-1",
            "ai-17-stage-3"
          ],
          "id": "ai-17-stage-5"
        },
        {
          "type": "reflect",
          "title": "按自己的选择试玩",
          "instruction": "挑一个合适办法试一小轮，不合适也可以停下来说明原因。",
          "scene": "workshop",
          "homeActivity": "用真实纸笔或积木试活动，家长记录孩子是否能指向自己加的条件。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 2,
          "id": "ai-17-stage-6"
        }
      ],
      "maxCalls": 3,
      "assessmentMode": "exploration",
      "trainingMode": "none",
      "actualTraining": false,
      "mission": "给桌边小游戏补一条真正需要的条件。",
      "artifact": "一个照顾到我的需要、亲手试过的活动方案。",
      "childOutcomes": [
        "用自己的话说出活动目的和一条实际需要，允许分开表达",
        "指出新回应有没有照顾自己的需要，并检查原目的是否保留",
        "试玩后表达采用、调整或保留的理由，成人提供内容时记录共同完成"
      ]
    },
    {
      "id": "ai-18",
      "curriculumId": "glacier-ai-foundations-v2",
      "subject": "ai",
      "worldId": "glacier",
      "parkIds": [
        "preschool"
      ],
      "order": 6,
      "title": "接着刚才的话做完一件事",
      "subtitle": "一起做一张小展览卡，看看前后怎样接起来。",
      "goal": "能在同轮已审核前文上继续提要求，完成标题和介绍相连的展览卡。",
      "description": "能在同轮已审核前文上继续提要求，完成标题和介绍相连的展览卡。",
      "categoryId": "ai-collaborate",
      "category": "表达与协作",
      "topic": "表达与协作",
      "duration": "15–20分钟",
      "contentVersion": 2,
      "coverArt": "assets/ai/foundations/cooperate.webp",
      "keywords": [
        "AI",
        "人工智能",
        "冰川",
        "表达与协作",
        "接着刚才的话做完一件事"
      ],
      "voiceIntro": "这一课，接着刚才的话做完一件事。一起做一张小展览卡，看看前后怎样接起来。",
      "teaching": [
        {
          "title": "接话，要带上刚才的线索",
          "text": "想接着一件事说下去，需要把这轮刚才的话一起带上。工具并不会永远记住你以前的一切。",
          "visual": "cooperate",
          "conceptDiagram": [
            "带上本轮真实前文",
            "再加这次的新要求",
            "不等于永久记得你"
          ]
        },
        {
          "title": "一小步接一小步",
          "text": "今天一起做张展览卡。先取标题，再写介绍，最后怎样摆、用哪个版本，还是由你决定。",
          "visual": "workshop",
          "conceptDiagram": [
            "先取一个标题",
            "接上一句介绍",
            "自己排成展览卡"
          ]
        }
      ],
      "teachingSkippable": true,
      "stages": [
        {
          "type": "plan",
          "title": "展览里放什么",
          "instruction": "想介绍什么？先用自己的话说，也可以介绍自己画的小物。",
          "scene": "workshop",
          "choices": [
            {
              "id": "hat",
              "label": "红帽子展览",
              "image": "assets/preschool/bay-actions/red-hat.webp",
              "requestText": "展览物品是故事里的红帽子"
            },
            {
              "id": "house",
              "label": "冰屋展览",
              "image": "assets/ai/ice-house.webp",
              "requestText": "展览物品是故事里的小冰屋"
            },
            {
              "id": "cup",
              "label": "小杯子展览",
              "image": "assets/preschool/props/cup.webp",
              "requestText": "展览物品是课程小杯子"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-18-stage-1",
          "voiceInstruction": "想介绍什么？先用自己的话说，也可以介绍自己画的小物。",
          "voiceKey": "ai-18-stage-1:expression-v2",
          "requireOwnWords": true,
          "customPrompt": "留下我自己的话",
          "selectionHelp": "可以介绍课程物品，也可以介绍自己画的小物。先说它是什么，想请工具帮哪一步。",
          "reflectionPrompt": "想介绍什么？原样记下你的意思，不要求句子完整。"
        },
        {
          "type": "live",
          "title": "先请它想一个标题",
          "instruction": "可以画出小物，再核对自己的说明，请工具想一个标题。",
          "scene": "workshop",
          "prompt": "为孩子自己说明的课程物品或自画小物想一个不超过八个汉字的展览标题。以孩子的原话和本次明确附上的草图为依据，不编造真实来源；意图已清楚就给标题，仍不清楚则只问一个简短问题。如果本次附有孩子确认的黑白草图，只把实际线条当观察材料，不从黑白图猜真实颜色；颜色只用孩子明确说明的信息。图中意图以孩子自己的解释为准，看不清或信息不足时只问一个简短开放问题，不强迫先猜，也不为了练习制造误解。不按画得像不像、是否识别成功给孩子评分，不声称生成了图片。",
          "conditionStageIds": [
            "ai-18-stage-1"
          ],
          "contextStageIds": [],
          "requiresImage": false,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "这个标题适合你要展示的物品吗？",
          "observationPrompt": "保留孩子第一次说明与本轮实际回应，观察他能否指出标题是否符合自己的意思；不把模型猜中名称当掌握证据。",
          "rehearsal": "案例演练，非本次实时结果：红帽子的冰川旅行",
          "suggestedMinutes": 2,
          "id": "ai-18-stage-2",
          "expressionInput": true,
          "voiceInstruction": "可以画出小物，再核对自己的说明，请工具想一个标题。",
          "voiceKey": "ai-18-stage-2:expression-v2",
          "sketch": {
            "enabled": true
          },
          "requestHelp": "前面确认过的原话会带上，可以再补一句；画不画由你决定。只发送本步预览并确认的草图。",
          "requestPlaceholder": "还有要补充给工具的话吗？（选填）"
        },
        {
          "type": "plan",
          "title": "介绍要突出什么",
          "contextPlanIds": [
            "ai-18-stage-1"
          ],
          "selectionHelp": "接着真实回应，说出要保留什么、还想介绍或澄清什么。黑白画不说明颜色；需要颜色时请自己补一句。",
          "instruction": "接着刚才的回应，说说要保留什么，还想补充什么。",
          "scene": "cooperate",
          "choices": [
            {
              "id": "use",
              "label": "介绍它怎么用",
              "image": "assets/preschool/props/boots.webp",
              "requestText": "接下来的一句介绍要说这个物品通常怎么用"
            },
            {
              "id": "look",
              "label": "介绍它的样子",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "想介绍物品的样子；只有本次实际附图或孩子明确说明的颜色外形才可使用，信息不足时问一句，不假装看见未附的图"
            },
            {
              "id": "story",
              "label": "说一个虚构故事",
              "image": "assets/ai/materials-red-hat-story.webp",
              "requestText": "接下来的一句介绍要明确说成虚构的小故事，不当作真实经历"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-18-stage-3",
          "voiceInstruction": "接着刚才的回应，说说要保留什么，还想补充什么。",
          "voiceKey": "ai-18-stage-3:expression-v2",
          "requireOwnWords": true,
          "customPrompt": "留下我自己的话",
          "reflectionPrompt": "我想保留……，还想说明……；只说这次需要的部分。"
        },
        {
          "type": "live",
          "title": "接着标题写一句介绍",
          "instruction": "核对补充的话和这次的画，再接着做一句介绍。",
          "scene": "cooperate",
          "prompt": "承接本轮已审核的真实前文，按孩子这次亲自补充的原话，保留他指定保留的部分，澄清或调整他指出的一处，完成一句简短展览介绍。若前次只是澄清问题，按本次说明补一个短标题和一句介绍，不把问题冒充标题。若编故事要说明是想象，不声称记得其它轮次。只有本次实际附图才可据图观察，不能假定仍看得到上一张图；未附图时只用确认文字。如果本次附有孩子确认的黑白草图，只把实际线条当观察材料，不从黑白图猜真实颜色；颜色只用孩子明确说明的信息。图中意图以孩子自己的解释为准，看不清或信息不足时只问一个简短开放问题，不强迫先猜，也不为了练习制造误解。不按画得像不像、是否识别成功给孩子评分，不声称生成了图片。",
          "conditionStageIds": [
            "ai-18-stage-1",
            "ai-18-stage-3"
          ],
          "contextStageIds": [
            "ai-18-stage-2"
          ],
          "requiresImage": false,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "工具接上的是你刚才的意思吗？你要求保留或补充的部分有没有体现？",
          "observationPrompt": "以孩子本次原话、实际前文和本次确认的图为准核对；程序带入前文不是孩子已经学会接话的证明。",
          "rehearsal": "案例演练，非本次实时结果：在这个想象的故事里，红帽子陪小海豹去找朋友。",
          "suggestedMinutes": 2,
          "id": "ai-18-stage-4",
          "expressionInput": true,
          "voiceInstruction": "核对补充的话和这次的画，再接着做一句介绍。",
          "voiceKey": "ai-18-stage-4:expression-v2",
          "sketch": {
            "enabled": true,
            "fromStageId": "ai-18-stage-2"
          },
          "requestHelp": "请自己说明要保留、补充或改哪一处；前一步的原画不会自动发送，想继续用它需要明确沿用并重新核对。",
          "requestPlaceholder": "还有要补充给工具的话吗？（选填）"
        },
        {
          "type": "review",
          "title": "前后接成一张卡",
          "instruction": "看着两次真实回应，指出接得上或还要说明的一处。",
          "scene": "workshop",
          "sourceStageIds": [
            "ai-18-stage-2",
            "ai-18-stage-4"
          ],
          "choices": [
            {
              "id": "keep",
              "label": "我想采用",
              "image": "assets/ai/foundations/cooperate.webp",
              "requestText": "我想采用"
            },
            {
              "id": "own",
              "label": "我有自己的想法",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "我有自己的想法"
            },
            {
              "id": "check",
              "label": "还想一起看看",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "还想一起看看"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-18-stage-1",
            "ai-18-stage-3"
          ],
          "id": "ai-18-stage-5",
          "voiceInstruction": "看着两次真实回应，指出接得上或还要说明的一处。",
          "voiceKey": "ai-18-stage-5:expression-v2"
        },
        {
          "type": "reflect",
          "title": "把展览卡摆出来",
          "instruction": "画一画物品，请家人帮忙写标题和介绍，再摆成你喜欢的样子。",
          "scene": "workshop",
          "homeActivity": "完成一张纸面或口头展览卡，指出哪里用了刚才的前文，哪里是自己的决定。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 2,
          "id": "ai-18-stage-6"
        }
      ],
      "maxCalls": 3,
      "assessmentMode": "exploration",
      "trainingMode": "none",
      "actualTraining": false,
      "mission": "接着刚才的话，一起完成一张小展览卡。",
      "artifact": "有标题、有一句介绍、由我排好的展览卡。",
      "childOutcomes": [
        "用自己的话说出要介绍的小物，允许画图辅助",
        "依据真实回应亲自补充或澄清一处，并说出想保留的内容",
        "核对前后是否接上自己的意思，完成自己的展览卡"
      ]
    },
    {
      "id": "ai-19",
      "curriculumId": "glacier-ai-foundations-v2",
      "subject": "ai",
      "worldId": "glacier",
      "parkIds": [
        "preschool"
      ],
      "order": 7,
      "title": "只求一点提示，剩下我来",
      "subtitle": "卡住时可以借一点方法，不用把决定都交出去。",
      "goal": "能选择所需帮助程度，用一个提示继续自己的任务，而非索取最终答案。",
      "description": "能选择所需帮助程度，用一个提示继续自己的任务，而非索取最终答案。",
      "categoryId": "ai-try-check",
      "category": "一起做，也核验",
      "topic": "一起做，也核验",
      "duration": "15–20分钟",
      "contentVersion": 1,
      "coverArt": "assets/ai/covers/ai-06.webp",
      "keywords": [
        "AI",
        "人工智能",
        "冰川",
        "一起做，也核验",
        "只求一点提示，剩下我来"
      ],
      "voiceIntro": "这一课，只求一点提示，剩下我来。卡住时可以借一点方法，不用把决定都交出去。",
      "teaching": [
        {
          "title": "先给自己的想法一点时间",
          "text": "先看图、摆一摆，有自己的尝试。需要帮助时，可以只请工具给一个方法，不必让它替你做完。",
          "visual": "cooperate"
        },
        {
          "title": "帮助多少，由你选择",
          "text": "提示可以是一个问题，也可以是别的例子。听完以后，接着动手的人还是你。",
          "visual": "roles"
        }
      ],
      "teachingSkippable": true,
      "stages": [
        {
          "type": "sequence",
          "title": "先排自己的故事",
          "instruction": "先看三张帽子故事图，排一种你能讲出来的顺序。",
          "scene": "story",
          "items": [
            {
              "id": "hat-on",
              "label": "帽子戴好了",
              "image": "assets/preschool/story/hat-on.webp",
              "requestText": "帽子戴好了"
            },
            {
              "id": "hat-blows",
              "label": "风把帽子吹走",
              "image": "assets/preschool/story/hat-blows.webp",
              "requestText": "风把帽子吹走"
            },
            {
              "id": "hat-caught",
              "label": "伙伴接住帽子",
              "image": "assets/preschool/story/hat-caught.webp",
              "requestText": "伙伴接住帽子"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-19-stage-1"
        },
        {
          "type": "plan",
          "title": "我只想要哪种帮助",
          "instruction": "选一种小帮助，不把自己的排序答案告诉工具。",
          "scene": "roles",
          "choices": [
            {
              "id": "question",
              "label": "问我一个观察问题",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "只问一个能帮助看图找先后的观察问题，不说本课图卡顺序"
            },
            {
              "id": "method",
              "label": "给一种观察方法",
              "image": "assets/preschool/props/book.webp",
              "requestText": "只说一种观察故事图先后的方法，不给本课具体排序答案"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-19-stage-2"
        },
        {
          "type": "live",
          "title": "请它只帮一点",
          "instruction": "核对只要一点帮助，再请工具给方法，自己的摆法留在本机。",
          "scene": "cooperate",
          "prompt": "孩子正在自己排列几张课程故事图。按孩子选择的帮助类型，只给一个简短观察问题或一种方法；不猜本课图片内容，不给具体排序，不给孩子评分。",
          "conditionStageIds": [
            "ai-19-stage-2"
          ],
          "contextStageIds": [],
          "requiresImage": false,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "这句话给的是提示，还是替你把故事排完了？",
          "observationPrompt": "若回应意外给出原题顺序，不再用该题证明独立掌握，转为另讲一个自己的故事。",
          "rehearsal": "案例演练，非本次实时结果：可以先找一找：哪张图里，事情还没有发生？",
          "suggestedMinutes": 2,
          "id": "ai-19-stage-3"
        },
        {
          "type": "review",
          "title": "这份帮助要不要用",
          "instruction": "请家人读出真实提示，决定用一点、换一种，还是自己继续。",
          "scene": "cooperate",
          "sourceStageIds": [
            "ai-19-stage-3"
          ],
          "choices": [
            {
              "id": "try",
              "label": "我用这一点试试",
              "image": "assets/ai/foundations/cooperate.webp",
              "requestText": "我用这一点试试"
            },
            {
              "id": "own",
              "label": "我先自己试",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "我先自己试"
            },
            {
              "id": "different",
              "label": "想换个小提示",
              "image": "assets/ai/foundations/tool.webp",
              "requestText": "想换个小提示"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-19-stage-2"
          ],
          "id": "ai-19-stage-4"
        },
        {
          "type": "live",
          "title": "可选：换一种小提示",
          "instruction": "如果已经能继续，可以跳过；需要时再请工具换一个小提示。",
          "scene": "cooperate",
          "prompt": "沿用本轮真实前文，换一个同样简短的观察问题或方法，不增加提示量，不给具体排序答案，不评分。",
          "conditionStageIds": [
            "ai-19-stage-2"
          ],
          "contextStageIds": [
            "ai-19-stage-3"
          ],
          "requiresImage": false,
          "optional": true,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "新的提示有没有留下让你自己想的地方？",
          "observationPrompt": "这是额外帮助，跳过不阻止课程完成。",
          "rehearsal": "案例演练，非本次实时结果：可以先看看：哪张图里的帽子还在原来的地方？",
          "suggestedMinutes": 1,
          "id": "ai-19-stage-5"
        },
        {
          "type": "reflect",
          "title": "用自己的话讲出来",
          "instruction": "回到图卡继续摆，再把你决定的故事说给家人听。",
          "scene": "story",
          "homeActivity": "家长只记录孩子如何用了提示。若工具说出了原题顺序，改为画或说一个新的帽子故事，不把旧题当独立掌握证据。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-19-stage-6"
        }
      ],
      "maxCalls": 3,
      "assessmentMode": "exploration",
      "trainingMode": "none",
      "actualTraining": false,
      "mission": "先排自己的故事，卡住时只借一点提示。",
      "artifact": "一段自己摆好、讲出来的帽子故事。",
      "childOutcomes": [
        "先有自己的摆法",
        "选择小帮助类型",
        "说明采用或不采用提示后自己做的一步"
      ]
    },
    {
      "id": "ai-20",
      "curriculumId": "glacier-ai-foundations-v2",
      "subject": "ai",
      "worldId": "glacier",
      "parkIds": [
        "preschool"
      ],
      "order": 8,
      "title": "这句话的依据在哪里",
      "subtitle": "把真实回应和图放在一起，找得到再相信。",
      "goal": "能回到同一张图指出依据，并在图片缺少信息时表达还不能确定。",
      "description": "能回到同一张图指出依据，并在图片缺少信息时表达还不能确定。",
      "categoryId": "ai-try-check",
      "category": "一起做，也核验",
      "topic": "一起做，也核验",
      "duration": "15–20分钟",
      "contentVersion": 1,
      "coverArt": "assets/ai/covers/ai-09.webp",
      "keywords": [
        "AI",
        "人工智能",
        "冰川",
        "一起做，也核验",
        "这句话的依据在哪里"
      ],
      "voiceIntro": "这一课，这句话的依据在哪里。把真实回应和图放在一起，找得到再相信。",
      "teaching": [
        {
          "title": "先看图，再听回答",
          "text": "先留下自己看到的线索，再请人工智能看同一张图。回答听起来像真的，也要回到图里找。",
          "visual": "evidence",
          "conceptDiagram": [
            "先留自己的观察",
            "请工具看同一张图",
            "再回图里找依据"
          ]
        },
        {
          "title": "找不到线索，可以先不确定",
          "text": "图片没有拍到的地方，谁也不能只凭猜测确定。可以说还不知道，再想办法查一查。",
          "visual": "closed-box",
          "conceptDiagram": [
            "外面能看见",
            "里面没有拍到",
            "缺线索，先不确定"
          ]
        }
      ],
      "teachingSkippable": true,
      "stages": [
        {
          "type": "plan",
          "title": "先留下自己的观察",
          "instruction": "先看红帽子和书的图，选你看见的一处，自己的观察先不发出去。",
          "scene": "evidence",
          "choices": [
            {
              "id": "hat",
              "label": "我看见红帽子",
              "image": "assets/preschool/bay-actions/red-hat.webp",
              "requestText": "我观察到红帽子"
            },
            {
              "id": "book",
              "label": "我看见一本书",
              "image": "assets/preschool/props/book.webp",
              "requestText": "我观察到一本打开的书"
            },
            {
              "id": "other",
              "label": "我还有别的发现",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "我有另一条自己的观察"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": true,
          "suggestedMinutes": 2,
          "id": "ai-20-stage-1"
        },
        {
          "type": "live",
          "title": "让 AI 看同一张图",
          "instruction": "这次自动附上同一张课程图，不把你的观察答案告诉它。",
          "scene": "evidence",
          "prompt": "请只根据这张课程图，说一句能在画面里直接指出来的发现。不要猜人物心情、图外事情或物品内部；看不清就说不确定。",
          "conditionStageIds": [],
          "contextStageIds": [],
          "requiresImage": true,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "这句话的依据能在原图中指出来吗？",
          "observationPrompt": "真实回应可以正确、错误或不确定，不能预设必错。",
          "rehearsal": "案例演练，非本次实时结果：这幅示例图里有一顶红帽子。",
          "suggestedMinutes": 2,
          "id": "ai-20-stage-2"
        },
        {
          "type": "review",
          "title": "回到图里找一找",
          "instruction": "请家人读出刚才的真实回应，再回到原图找依据。",
          "scene": "evidence",
          "sourceStageIds": [
            "ai-20-stage-2"
          ],
          "choices": [
            {
              "id": "found",
              "label": "我找到了依据",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "我找到了依据"
            },
            {
              "id": "different",
              "label": "有地方对不上",
              "image": "assets/preschool/props/box.webp",
              "requestText": "有地方对不上"
            },
            {
              "id": "uncertain",
              "label": "我还不能确定",
              "image": "assets/ai/foundations/roles.webp",
              "requestText": "我还不能确定"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-20-stage-1"
          ],
          "reflectionPrompt": "可以指图说明，也可以说还需要家人一起核对。",
          "id": "ai-20-stage-3"
        },
        {
          "type": "live",
          "title": "换成看不见里面的盒子",
          "instruction": "盒子图会自动附上，听听工具能说出什么，又不能确定什么。",
          "scene": "closed-box",
          "prompt": "只根据这张关着的盒子课程图，能确定里面是什么或有多少吗？请用一句话分清实际可见信息与不能确定的信息，不猜内部答案。",
          "conditionStageIds": [],
          "contextStageIds": [],
          "requiresImage": true,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "盒子图里真的有关于里面的线索吗？",
          "observationPrompt": "这个请求独立发送，不带上一次回应或孩子的猜测。",
          "rehearsal": "案例演练，非本次实时结果：能看见关着的盒子，但看不见里面，不能确定内容。",
          "suggestedMinutes": 2,
          "id": "ai-20-stage-4"
        },
        {
          "type": "review",
          "title": "没有线索时怎么办",
          "instruction": "把这次真实回应和盒子图放在一起，说说哪里还看不见。",
          "scene": "closed-box",
          "sourceStageIds": [
            "ai-20-stage-4"
          ],
          "choices": [
            {
              "id": "not-visible",
              "label": "里面还看不见",
              "image": "assets/preschool/props/box.webp",
              "requestText": "里面还看不见"
            },
            {
              "id": "check",
              "label": "需要另找线索",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "需要另找线索"
            },
            {
              "id": "together",
              "label": "请家人一起核对",
              "image": "assets/ai/foundations/roles.webp",
              "requestText": "请家人一起核对"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "reflectionPrompt": "不要求给盒子里编一个答案，也不要求模型一定答错。",
          "id": "ai-20-stage-5"
        },
        {
          "type": "reflect",
          "title": "把核对办法带走",
          "instruction": "说一条这次找得到的依据，再说一件还不能确定的事。",
          "scene": "roles",
          "homeActivity": "回到纸质绘本或眼前物品，做一次不上传照片的观察核对。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 2,
          "id": "ai-20-stage-6"
        }
      ],
      "maxCalls": 3,
      "assessmentMode": "exploration",
      "trainingMode": "none",
      "actualTraining": false,
      "mission": "当一次小小核对员，回图找一句话的依据。",
      "artifact": "一条找得到的依据，和一件还不能确定的事。",
      "childOutcomes": [
        "第一份观察保存在本地且未作为答案提交",
        "对照实际回应指出依据或表达不确定",
        "区分可见外部与不可见内部"
      ]
    },
    {
      "id": "ai-21",
      "curriculumId": "glacier-ai-foundations-v2",
      "subject": "ai",
      "worldId": "glacier",
      "parkIds": [
        "preschool"
      ],
      "order": 9,
      "title": "这个点子真的能用吗",
      "subtitle": "工具给办法，合不合适要亲手试一试。",
      "goal": "能先有自己的办法，试验AI候选，并根据实物结果决定保留或修改。",
      "description": "能先有自己的办法，试验AI候选，并根据实物结果决定保留或修改。",
      "categoryId": "ai-try-check",
      "category": "一起做，也核验",
      "topic": "一起做，也核验",
      "duration": "15–20分钟",
      "contentVersion": 1,
      "coverArt": "assets/ai/covers/ai-04.webp",
      "keywords": [
        "AI",
        "人工智能",
        "冰川",
        "一起做，也核验",
        "这个点子真的能用吗"
      ],
      "voiceIntro": "这一课，这个点子真的能用吗。工具给办法，合不合适要亲手试一试。",
      "teaching": [
        {
          "title": "建议还不是结果",
          "text": "人工智能说可以这样做，不代表眼前一定成功。先看看材料，再亲手试一试。",
          "visual": "shelter"
        },
        {
          "title": "没成功，也有新发现",
          "text": "站稳了、倒下了，都是真实的结果。说出发生了什么，再决定要不要换一种办法。",
          "visual": "cooperate"
        }
      ],
      "teachingSkippable": true,
      "stages": [
        {
          "type": "reflect",
          "title": "先想自己的办法",
          "instruction": "拿一张纸卡，先试一种让它站起来的办法，不急着问工具。",
          "scene": "shelter",
          "homeActivity": "在成人陪伴下用纸卡、杯子、木积木尝试；不使用热、尖锐或沉重材料。先保留自己的观察。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-21-stage-1"
        },
        {
          "type": "plan",
          "title": "把现有材料说清楚",
          "instruction": "选出这次真的能用的材料，也可以请家人补充一句限制。",
          "scene": "shelter",
          "choices": [
            {
              "id": "paper-blocks",
              "label": "纸卡和积木",
              "image": "assets/ai/blocks.webp",
              "requestText": "能用的材料只有一张纸卡和几块木积木"
            },
            {
              "id": "paper-cup",
              "label": "纸卡和杯子",
              "image": "assets/preschool/props/cup.webp",
              "requestText": "能用的材料只有一张纸卡和一只空杯子"
            },
            {
              "id": "paper-only",
              "label": "只有一张纸卡",
              "image": "assets/ai/paper.webp",
              "requestText": "能用的材料只有一张可折的纸卡"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-21-stage-2"
        },
        {
          "type": "live",
          "title": "再借一个候选办法",
          "instruction": "告诉工具现有材料，只请它给一种适合小朋友试的办法。",
          "scene": "shelter",
          "prompt": "孩子想让一张纸卡站起来，请严格使用已确认材料给一种简单候选方法，两句以内。不要增加未提供的工具，不声称一定成功，不用热、尖锐或沉重材料。",
          "conditionStageIds": [
            "ai-21-stage-2"
          ],
          "contextStageIds": [],
          "requiresImage": false,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "提到的材料真的有吗？你愿意先试哪一步？",
          "observationPrompt": "模型建议只是候选，材料可用性与安全由成人把关。",
          "rehearsal": "案例演练，非本次实时结果：可以把纸卡折出一个小底边，再放到桌上试站稳。",
          "suggestedMinutes": 2,
          "id": "ai-21-stage-3"
        },
        {
          "type": "reflect",
          "title": "亲手试，记下发生什么",
          "instruction": "选自己的或工具的办法，动手试一轮，把看到的结果说出来。",
          "scene": "shelter",
          "homeActivity": "可以口头说明站稳、倒下或还没试成；不把任何结果判成孩子能力差。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": false,
          "suggestedMinutes": 3,
          "id": "ai-21-stage-4",
          "responseOptions": [
            {
              "id": "stood",
              "label": "纸卡站稳了",
              "image": "assets/ai/paper.webp",
              "requestText": "我用确认的材料按这个办法试过，纸卡站稳了"
            },
            {
              "id": "fell",
              "label": "纸卡又倒下了",
              "image": "assets/ai/blocks.webp",
              "requestText": "我用确认的材料试过，纸卡又倒下了"
            },
            {
              "id": "not-tried",
              "label": "我还没有试",
              "image": "assets/ai/foundations/roles.webp",
              "requestText": "我还没有真正试过，不能说办法成功了"
            }
          ]
        },
        {
          "type": "live",
          "title": "可选：带着实际结果再问",
          "instruction": "还想借一点帮助，可以说出刚才的结果，再请它调整一处。",
          "scene": "cooperate",
          "prompt": "沿用本轮真实前文，结合孩子确认的实物试验结果，只调整一种方法的一处；仍只用原材料，不保证一定成功。没有确认过的实际需要或试验结果时，先问一个简短澄清问题，不猜测孩子做过什么。",
          "conditionStageIds": [
            "ai-21-stage-2",
            "ai-21-stage-4"
          ],
          "contextStageIds": [
            "ai-21-stage-3"
          ],
          "requiresImage": false,
          "optional": true,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "调整针对的是你真正看到的结果吗？",
          "observationPrompt": "只发送家长确认过的试验描述，不从模型文字推定实物成功。",
          "rehearsal": "案例演练，非本次实时结果：如果纸卡总向前倒，可以把底边再折宽一点，然后再试。",
          "suggestedMinutes": 1,
          "id": "ai-21-stage-5"
        },
        {
          "type": "reflect",
          "title": "决定下一步由我来",
          "instruction": "说说要保留、换办法，还是先停下来，请家人记录你的理由。",
          "scene": "roles",
          "homeActivity": "不用再次调用也可结束。家长记录孩子是否回到实物结果作决定。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-21-stage-6"
        }
      ],
      "maxCalls": 3,
      "assessmentMode": "exploration",
      "trainingMode": "none",
      "actualTraining": false,
      "mission": "用手边材料让纸卡站起来，看看办法能不能用。",
      "artifact": "一次真实试验，和我决定保留或改动的办法。",
      "childOutcomes": [
        "先自己尝试",
        "用已确认材料实际试验",
        "根据实物结果保留、修改或暂停"
      ]
    },
    {
      "id": "ai-22",
      "curriculumId": "glacier-ai-foundations-v2",
      "subject": "ai",
      "worldId": "glacier",
      "parkIds": [
        "preschool"
      ],
      "order": 10,
      "title": "故事由我作主",
      "subtitle": "先有自己的主意，再借一个不同的点子。",
      "goal": "能保留自己的故事想法，把AI候选当作可选择的材料，并说明最终取舍。",
      "description": "能保留自己的故事想法，把AI候选当作可选择的材料，并说明最终取舍。",
      "categoryId": "ai-create-explore",
      "category": "创造与探索",
      "topic": "创造与探索",
      "duration": "15–20分钟",
      "contentVersion": 1,
      "coverArt": "assets/ai/covers/ai-07.webp",
      "keywords": [
        "AI",
        "人工智能",
        "冰川",
        "创造与探索",
        "故事由我作主"
      ],
      "voiceIntro": "这一课，故事由我作主。先有自己的主意，再借一个不同的点子。",
      "teaching": [
        {
          "title": "你的主意先出场",
          "text": "先选想讲的角色和事情，也可以先画一幕。你自己的故事，不需要和工具的版本一样。",
          "visual": "workshop"
        },
        {
          "title": "借一个点子，不把作品交出去",
          "text": "工具可以给候选。你可以用一句、改一句，或者坚持原来的结尾，最后由你决定。",
          "visual": "story"
        }
      ],
      "teachingSkippable": true,
      "stages": [
        {
          "type": "plan",
          "title": "选我的故事材料",
          "instruction": "选一两张想放进故事的图卡，也可以自己说一个新设定。",
          "scene": "story",
          "choices": [
            {
              "id": "seal",
              "label": "小海豹做主角",
              "image": "assets/ai/seal.webp",
              "requestText": "主角是虚构的小海豹"
            },
            {
              "id": "house",
              "label": "故事发生在冰屋",
              "image": "assets/ai/ice-house.webp",
              "requestText": "地点是故事里的小冰屋"
            },
            {
              "id": "hat",
              "label": "红帽子遇到风",
              "image": "assets/preschool/bay-actions/red-hat.webp",
              "requestText": "小困难是一顶红帽子被风吹走"
            }
          ],
          "allowCustom": true,
          "maxSelections": 2,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-22-stage-1"
        },
        {
          "type": "reflect",
          "title": "先想自己的结尾",
          "instruction": "先说或画一个自己的结尾，家人可以原样记下来。",
          "scene": "story",
          "homeActivity": "原始结尾先留在本地；不要求文字完整，也不把它当作给模型评分的材料。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-22-stage-2"
        },
        {
          "type": "live",
          "title": "借一个不同候选",
          "instruction": "只发选好的故事设定，先不把你原来的结尾告诉工具。",
          "scene": "story",
          "prompt": "按孩子确认的虚构故事设定，给一个两句以内的结尾候选。不要评价或猜测孩子原来的结尾，不增加真实个人经历。",
          "conditionStageIds": [
            "ai-22-stage-1"
          ],
          "contextStageIds": [],
          "requiresImage": false,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "和你的结尾哪里一样、哪里不同？",
          "observationPrompt": "孩子原始结尾是私人创作基线，不自动提交；不把模型结尾当标准答案。",
          "rehearsal": "案例演练，非本次实时结果：小海豹请伙伴扶住门，把红帽子放回了冰屋。",
          "suggestedMinutes": 2,
          "id": "ai-22-stage-3"
        },
        {
          "type": "review",
          "title": "我的结尾，由我选",
          "instruction": "把自己的主意和真实候选放一起，选想保留的版本。",
          "scene": "workshop",
          "sourceStageIds": [
            "ai-22-stage-3"
          ],
          "choices": [
            {
              "id": "mine",
              "label": "保留我的结尾",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "保留我的结尾"
            },
            {
              "id": "borrow",
              "label": "借用一句",
              "image": "assets/preschool/props/book.webp",
              "requestText": "借用一句"
            },
            {
              "id": "mix",
              "label": "重新组合",
              "image": "assets/ai/foundations/cooperate.webp",
              "requestText": "重新组合"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-22-stage-2"
          ],
          "reflectionPrompt": "可以请家人记下最终决定，不需要向工具解释对错。",
          "id": "ai-22-stage-4"
        },
        {
          "type": "live",
          "title": "可选：再借一个不同结尾",
          "instruction": "已经满意可以跳过；还想多看一个点子，再请工具给不同结尾。",
          "scene": "cooperate",
          "prompt": "沿用孩子确认的故事设定和本轮真实前文，再给一个不同的结尾候选，两句以内。不评价哪一个更好，不猜测或索取孩子的私人初稿。",
          "conditionStageIds": [
            "ai-22-stage-1"
          ],
          "contextStageIds": [
            "ai-22-stage-3"
          ],
          "requiresImage": false,
          "optional": true,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "这次的新点子，有没有你愿意借用的一小处？",
          "observationPrompt": "额外候选完全可跳过，孩子原始结尾和上一项取舍不自动提交。",
          "rehearsal": "案例演练，非本次实时结果：也可以让小海豹先收好帽子，和伙伴约好下次再去探险。",
          "suggestedMinutes": 1,
          "id": "ai-22-stage-5"
        },
        {
          "type": "reflect",
          "title": "讲我的完整故事",
          "instruction": "用你最后决定的图卡和话，向家人讲一次自己的故事。",
          "scene": "story",
          "homeActivity": "指出至少一处自己的想法和一处采用或没有采用工具建议的选择。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-22-stage-6"
        }
      ],
      "maxCalls": 3,
      "assessmentMode": "exploration",
      "trainingMode": "none",
      "actualTraining": false,
      "mission": "先想自己的结尾，再完成我的冰川小故事。",
      "artifact": "一段我最后作主的故事，或一张故事画。",
      "childOutcomes": [
        "先有自己的故事想法",
        "说明使用或拒绝候选的一处选择",
        "讲出自己最后决定的版本"
      ]
    },
    {
      "id": "ai-23",
      "curriculumId": "glacier-ai-foundations-v2",
      "subject": "ai",
      "worldId": "glacier",
      "parkIds": [
        "preschool"
      ],
      "order": 11,
      "title": "设计一个大家能玩的新游戏",
      "subtitle": "点子可以一起想，规则要让伙伴真的能参与。",
      "goal": "能选材料、提出一条参与需要，试玩后决定怎样修改游戏。",
      "description": "能选材料、提出一条参与需要，试玩后决定怎样修改游戏。",
      "categoryId": "ai-create-explore",
      "category": "创造与探索",
      "topic": "创造与探索",
      "duration": "15–20分钟",
      "contentVersion": 1,
      "coverArt": "assets/ai/covers/ai-12.webp",
      "keywords": [
        "AI",
        "人工智能",
        "冰川",
        "创造与探索",
        "设计一个大家能玩的新游戏"
      ],
      "voiceIntro": "这一课，设计一个大家能玩的新游戏。点子可以一起想，规则要让伙伴真的能参与。",
      "teaching": [
        {
          "title": "先想给谁玩",
          "text": "不同伙伴可能有不同需要。先说材料和想照顾的事情，再请工具一起想一个点子。",
          "visual": "workshop"
        },
        {
          "title": "规则要真的试一轮",
          "text": "听起来有趣，还要看看能不能玩。有人没机会、规则太难，都可以改，也可以用自己的玩法。",
          "visual": "cooperate"
        }
      ],
      "teachingSkippable": true,
      "stages": [
        {
          "type": "plan",
          "title": "我们有什么材料",
          "instruction": "选一组真实可用的桌边材料，或者请家人写下自己的材料。",
          "scene": "workshop",
          "choices": [
            {
              "id": "draw",
              "label": "纸和铅笔",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "游戏材料只有纸和铅笔"
            },
            {
              "id": "blocks",
              "label": "一盒木积木",
              "image": "assets/ai/materials-friend-b.webp",
              "requestText": "游戏材料只有一盒木积木"
            },
            {
              "id": "cards",
              "label": "几张空白图卡",
              "image": "assets/ai/paper.webp",
              "requestText": "游戏材料只有几张空白纸卡"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-23-stage-1"
        },
        {
          "type": "plan",
          "title": "要照顾什么需要",
          "instruction": "选一条大家能参与的需要，不用告诉工具真实伙伴的个人信息。",
          "scene": "roles",
          "choices": [
            {
              "id": "turns",
              "label": "每个人都有轮次",
              "image": "assets/ai/materials-friend-c.webp",
              "requestText": "每个人都要有动手的轮次"
            },
            {
              "id": "quiet",
              "label": "安静地坐着玩",
              "image": "assets/preschool/props/book.webp",
              "requestText": "两位伙伴需要坐在桌边安静地玩"
            },
            {
              "id": "easy",
              "label": "规则只要两步",
              "image": "assets/ai/foundations/tool.webp",
              "requestText": "游戏规则最多两步，适合初次玩的幼儿"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-23-stage-2"
        },
        {
          "type": "live",
          "title": "一起想一个新玩法",
          "instruction": "把材料和参与需要交给工具，请它给一个可以试玩的候选。",
          "scene": "workshop",
          "prompt": "为两位虚构伙伴设计一个桌边小游戏，严格使用孩子确认的材料和参与需要，规则两句以内。不淘汰、不嘲笑、不比速度，不增加危险动作或外部工具。",
          "conditionStageIds": [
            "ai-23-stage-1",
            "ai-23-stage-2"
          ],
          "contextStageIds": [],
          "requiresImage": false,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "每个人有事做吗？现有材料够用吗？",
          "observationPrompt": "不由模型判断游戏好坏；成人先核对适合试玩。",
          "rehearsal": "案例演练，非本次实时结果：两人轮流画一笔，每画一笔都说一句这幅画接下来会发生什么。",
          "suggestedMinutes": 2,
          "id": "ai-23-stage-3"
        },
        {
          "type": "reflect",
          "title": "试玩一小轮，再留下结果",
          "instruction": "选工具或自己的玩法试一轮，说说哪里好玩、哪里还需要改。",
          "scene": "workshop",
          "homeActivity": "成人陪伴，只用现有桌边材料。可以停止或调整，不要求把游戏玩成功。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": false,
          "suggestedMinutes": 3,
          "id": "ai-23-stage-4",
          "responseOptions": [
            {
              "id": "everyone",
              "label": "大家都有机会",
              "image": "assets/ai/materials-friend-c.webp",
              "requestText": "实际试玩时，两位伙伴都有动手的机会"
            },
            {
              "id": "waiting",
              "label": "有人等得太久",
              "image": "assets/ai/foundations/roles.webp",
              "requestText": "实际试玩时，有一位伙伴等待很久才能参与"
            },
            {
              "id": "unclear",
              "label": "规则还不清楚",
              "image": "assets/ai/foundations/tool.webp",
              "requestText": "实际试玩时，我们还不能明白应该先做哪一步"
            },
            {
              "id": "not-tried",
              "label": "我还没有试玩",
              "image": "assets/ai/foundations/roles.webp",
              "requestText": "我还没有真正试玩，不能说游戏已经可行"
            }
          ]
        },
        {
          "type": "live",
          "title": "可选：只改一条规则",
          "instruction": "如果想调整，把试玩中真正遇到的问题说清楚，再改一条规则。",
          "scene": "cooperate",
          "prompt": "沿用本轮真实游戏候选，根据孩子确认的试玩结果只修改一条规则；保留材料和参与需要，两句以内。不替孩子评价输赢或作品高低。没有确认过的实际需要或试验结果时，先问一个简短澄清问题，不猜测孩子做过什么。",
          "conditionStageIds": [
            "ai-23-stage-1",
            "ai-23-stage-2",
            "ai-23-stage-4"
          ],
          "contextStageIds": [
            "ai-23-stage-3"
          ],
          "requiresImage": false,
          "optional": true,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "修改有没有照顾刚才真实遇到的问题？",
          "observationPrompt": "试玩描述由孩子和家长确认，不假设每个建议都可行。",
          "rehearsal": "案例演练，非本次实时结果：如果等候太久，可以每人只画一笔就交换。",
          "suggestedMinutes": 1,
          "id": "ai-23-stage-5"
        },
        {
          "type": "reflect",
          "title": "介绍我们的最终玩法",
          "instruction": "把最后选定的规则说给家人听，指出自己改过或保留的一处。",
          "scene": "roles",
          "homeActivity": "允许拒绝工具玩法，完成自己设计的游戏；过程记录不等于游戏设计能力评分。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 4,
          "id": "ai-23-stage-6"
        }
      ],
      "maxCalls": 3,
      "assessmentMode": "exploration",
      "trainingMode": "none",
      "actualTraining": false,
      "mission": "为伙伴设计一个桌边游戏，真的试玩一轮。",
      "artifact": "一套由我决定、试过并能说清的小规则。",
      "childOutcomes": [
        "提出材料与参与需要",
        "实际试玩并描述结果",
        "保留或修改一条规则并能说明原因"
      ]
    },
    {
      "id": "ai-24",
      "curriculumId": "glacier-ai-foundations-v2",
      "subject": "ai",
      "worldId": "glacier",
      "parkIds": [
        "preschool"
      ],
      "order": 12,
      "title": "我自己的小项目",
      "subtitle": "我来提问题，也来决定工具怎样帮忙。",
      "goal": "能提出一个自己的目标，选择合适帮助，完成并介绍至少一项自己的决定。",
      "description": "能提出一个自己的目标，选择合适帮助，完成并介绍至少一项自己的决定。",
      "categoryId": "ai-create-explore",
      "category": "创造与探索",
      "topic": "创造与探索",
      "duration": "15–20分钟",
      "contentVersion": 2,
      "coverArt": "assets/ai/foundations/workshop.webp",
      "keywords": [
        "AI",
        "人工智能",
        "冰川",
        "创造与探索",
        "我自己的小项目"
      ],
      "voiceIntro": "这一课，我自己的小项目。我来提问题，也来决定工具怎样帮忙。",
      "teaching": [
        {
          "title": "这次从你的问题开始",
          "text": "你想完成什么？可以做故事、邀请卡或小玩法，也可以提出一个自己的新点子。",
          "visual": "workshop"
        },
        {
          "title": "你来安排工具的工作",
          "text": "想一想哪一步自己做，哪一步借点帮助。最后的选择和作品，都要留下你自己的主意。",
          "visual": "roles"
        }
      ],
      "teachingSkippable": true,
      "stages": [
        {
          "type": "plan",
          "title": "我的项目目标",
          "instruction": "这次想做什么？先说自己的目标，需要时再看图卡。",
          "scene": "workshop",
          "choices": [
            {
              "id": "story",
              "label": "做一个小故事",
              "image": "assets/ai/materials-red-hat-story.webp",
              "requestText": "项目目标是做一个虚构小故事"
            },
            {
              "id": "invite",
              "label": "做一张邀请卡",
              "image": "assets/ai/paper.webp",
              "requestText": "项目目标是做一张给虚构伙伴的邀请卡"
            },
            {
              "id": "game",
              "label": "设计一个小玩法",
              "image": "assets/ai/covers/ai-05.webp",
              "requestText": "项目目标是设计一个桌边小玩法"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-24-stage-1",
          "voiceInstruction": "这次想做什么？先说自己的目标，需要时再看图卡。",
          "voiceKey": "ai-24-stage-1:expression-v2",
          "requireOwnWords": true,
          "customPrompt": "留下我自己的话",
          "selectionHelp": "先想自己的小目标。图卡只是起点，也可以做不同的小项目，不要求把几种细节一次说齐。",
          "reflectionPrompt": "我想做……；请家人原样记下，不替你补想法。"
        },
        {
          "type": "plan",
          "title": "这一步想借什么帮助",
          "instruction": "哪一步想借帮助？用自己的话说，多少由你决定。",
          "scene": "cooperate",
          "choices": [
            {
              "id": "ideas",
              "label": "给我一个候选点子",
              "image": "assets/ai/foundations/tool.webp",
              "requestText": "请只给一个候选点子，最后由我决定"
            },
            {
              "id": "hint",
              "label": "只给一点方法提示",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "请只给一点方法提示，不替我把作品做完"
            },
            {
              "id": "short",
              "label": "说得简短清楚",
              "image": "assets/preschool/props/book.webp",
              "requestText": "回应要简短、清楚，适合家长读给幼儿听"
            }
          ],
          "allowCustom": true,
          "maxSelections": 2,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-24-stage-2",
          "voiceInstruction": "哪一步想借帮助？用自己的话说，多少由你决定。",
          "voiceKey": "ai-24-stage-2:expression-v2",
          "requireOwnWords": true,
          "customPrompt": "留下我自己的话",
          "selectionHelp": "说清这一步想借什么帮助。可以只要一点提示，也可以说明要保留自己的哪部分。",
          "reflectionPrompt": "这一步请帮我……；我想自己做……。"
        },
        {
          "type": "live",
          "title": "只让工具帮我这一小步",
          "instruction": "可以画草图，核对自己的目标和要求，再请工具帮这一小步。",
          "scene": "workshop",
          "prompt": "按孩子亲自确认的项目目标和帮助范围，给一到两句候选、理解复述或方法提示。图卡只供构思，不替孩子补主题或评价作品。若目标是准备画图，帮助说明孩子想要的画面或下一小步，不声称已经生成图片。不替孩子把整件事做完；目标不明确时只问一个简短开放问题。如果本次附有孩子确认的黑白草图，只把实际线条当观察材料，不从黑白图猜真实颜色；颜色只用孩子明确说明的信息。图中意图以孩子自己的解释为准，看不清或信息不足时只问一个简短开放问题，不强迫先猜，也不为了练习制造误解。不按画得像不像、是否识别成功给孩子评分，不声称生成了图片。",
          "conditionStageIds": [
            "ai-24-stage-1",
            "ai-24-stage-2"
          ],
          "contextStageIds": [],
          "requiresImage": false,
          "optional": false,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "这份帮助做的是你指定的那一步吗？",
          "observationPrompt": "记录目标和关键意思由谁提出；孩子可用图和短话表达，不要求固定三项齐全，也不把模型复述成功当独立掌握。",
          "rehearsal": "案例演练，非本次实时结果：如果要做邀请卡，可以先自己画喜欢的活动，再选一句邀请的话。",
          "suggestedMinutes": 2,
          "id": "ai-24-stage-3",
          "expressionInput": true,
          "voiceInstruction": "可以画草图，核对自己的目标和要求，再请工具帮这一小步。",
          "voiceKey": "ai-24-stage-3:expression-v2",
          "sketch": {
            "enabled": true
          },
          "requestHelp": "前面确认过的原话会带上，可以再补一句；画不画由你决定。只发送本步预览并确认的草图。",
          "requestPlaceholder": "还有要补充给工具的话吗？（选填）"
        },
        {
          "type": "review",
          "title": "决定怎样使用这份帮助",
          "instruction": "把自己的目标和真实回应对照，选要采用、改动或自己完成的部分。",
          "scene": "workshop",
          "sourceStageIds": [
            "ai-24-stage-3"
          ],
          "choices": [
            {
              "id": "keep",
              "label": "我想采用",
              "image": "assets/ai/foundations/cooperate.webp",
              "requestText": "我想采用"
            },
            {
              "id": "own",
              "label": "我有自己的想法",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "我有自己的想法"
            },
            {
              "id": "check",
              "label": "还想一起看看",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "还想一起看看"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-24-stage-1",
            "ai-24-stage-2"
          ],
          "reflectionPrompt": "这份取舍先留本机；下一步想交给工具的修改，需要在那里重新说明并确认。",
          "id": "ai-24-stage-4"
        },
        {
          "type": "live",
          "title": "可选：按我的话补充或修改",
          "instruction": "需要时自己说清想改什么，已经够用就跳过，继续做作品。",
          "scene": "cooperate",
          "prompt": "保留孩子已确认的项目目标与帮助范围，承接本轮已审核的真实前文，只按孩子在本步明确确认的修改原话补充或调整。孩子说保留时可确认保留，不为凑变化另换方案；孩子只要求改一处时，不擅自重做整个作品。未说明本次修改时不编造要求。给一到两句候选、理解复述或提示，不索取私人比较记录。只有本次实际附图才可据图观察，不假定仍看到上次的图。如果本次附有孩子确认的黑白草图，只把实际线条当观察材料，不从黑白图猜真实颜色；颜色只用孩子明确说明的信息。图中意图以孩子自己的解释为准，看不清或信息不足时只问一个简短开放问题，不强迫先猜，也不为了练习制造误解。不按画得像不像、是否识别成功给孩子评分，不声称生成了图片。",
          "conditionStageIds": [
            "ai-24-stage-1",
            "ai-24-stage-2"
          ],
          "contextStageIds": [
            "ai-24-stage-3"
          ],
          "requiresImage": false,
          "optional": true,
          "parentReviewRequired": true,
          "assessmentMode": "unscored",
          "reviewQuestion": "回应有没有照你这次亲自说的去改？你想保留的部分还在吗？",
          "observationPrompt": "只有本步明确确认的原话和草图进入追加请求，私人review不外发；无需修改时允许跳过，不以追加调用次数或图片漂亮程度评分。",
          "rehearsal": "案例演练，非本次实时结果：如果想先自己动手，也可以只借一句起头的话，再画自己的内容。",
          "suggestedMinutes": 1,
          "id": "ai-24-stage-5",
          "expressionInput": true,
          "voiceInstruction": "需要时自己说清想改什么，已经够用就跳过，继续做作品。",
          "voiceKey": "ai-24-stage-5:expression-v2",
          "sketch": {
            "enabled": true,
            "fromStageId": "ai-24-stage-3"
          },
          "requestHelp": "想继续请自己说明这次要补充、修改或保留什么。这里确认的话才会发送；上一项私人取舍不会自动带过去。已经够用可以直接跳过。要看原画请明确沿用，再核对。",
          "requestPlaceholder": "我想保留……；这次请改……（用自己的话，也可以只说需要的部分）",
          "requestOwnWords": true
        },
        {
          "type": "reflect",
          "title": "做出来，分享我的决定",
          "instruction": "完成一个小成果，说说自己的目标、工具帮的一步和最后的选择。",
          "scene": "workshop",
          "homeActivity": "可画、摆图卡、口头表演或做纸面作品。家长记录一次自主提问或取舍，不要求背概念，不要求成品精美。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 4,
          "id": "ai-24-stage-6"
        }
      ],
      "maxCalls": 3,
      "assessmentMode": "exploration",
      "trainingMode": "none",
      "actualTraining": false,
      "mission": "提一个自己的小目标，挑需要的帮助，把它做出来。",
      "artifact": "一个自己选目标、自己作取舍的小成果。",
      "childOutcomes": [
        "亲自提出一个小目标，可借助图卡或草图，记录成人有没有替想内容",
        "说明这一小步想借什么帮助，不要求固定句式或细节数量",
        "核对真实回应，提出一处有针对性的修改或说明保留的理由"
      ]
    }
  ]
};
  // Diagram layout is separate from the recorded teaching text.
  const diagramKinds={'ai-13':['parallel','family','flow'],'ai-14':['parallel','training-use','parallel'],'ai-15':['parallel','parallel'],'ai-18':['parallel','flow'],'ai-20':['flow','parallel']};
  for(const course of curriculum.courses)course.teaching.forEach((page,index)=>{
    if(page.conceptDiagram)page.conceptDiagramType=diagramKinds[course.id]?.[index]||'parallel';
  });
  curriculum.courses.find(course=>course.id==='ai-14').historyTrail=[
    {label:'人写规则',image:'assets/ai/foundations/roles.webp'},
    {label:'从例子找规律',image:'assets/ai/materials-example-learning.webp'},
    {label:'生成新的内容',image:'assets/ai/foundations/tool.webp'}
  ];
  function freeze(value){
    if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}
    return value;
  }
  return freeze(curriculum);
});
