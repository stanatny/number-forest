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
      "learningCheck": {
        "application": {
          "id": "application-method-v2",
          "type": "ask",
          "title": "把名字写上车牌",
          "stimulus": "你做了一辆小木车，打算给它挂名牌。假如 AI 给你两个主意：“慢悠悠”和“闪电轮”。",
          "prompt": "先说你会怎样请 AI 想名字。再挑一个写上车牌，也可以起你自己的名字。",
          "criteria": [
            "向 AI 提出给自己的小木车起名的请求；生活里的简短说法就可以。",
            "为自己的车选定或自创一个名字。能说出自己要用哪个就够，名字和喜好由孩子决定。"
          ],
          "followUps": [
            "如果 AI 只听得到你说的这句话，它会给什么东西起名？",
            "两句建议都听过了，你想在自己的车上写什么名字？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-13-application-method-v2.mp3"
        },
        "goal": "我能指出哪句是人提的请求，哪句是 AI 回的主意，再自己决定用不用。",
        "activityPurpose": "帽子、杯子、冰屋都可以选。你选哪样，AI 就给哪样想名字。等名字回来，你来决定用不用。",
        "questions": [
          {
            "id": "ask",
            "prompt": "你折了一只纸船，想请 AI 帮它想个名字。你会发哪一句？",
            "choices": [
              {
                "id": "observation",
                "label": "我折好了一只纸船。"
              },
              {
                "id": "request",
                "label": "帮我的纸船想个名字吧。"
              },
              {
                "id": "choice",
                "label": "我决定叫它“小水滴”。"
              }
            ],
            "answer": "request",
            "explanation": "“帮我的纸船想个名字吧”告诉 AI 要帮哪件事。这就是你发出的请求。",
            "retryHint": "再看三句话，哪一句请对方做一件事？"
          },
          {
            "id": "reply",
            "prompt": "小北的玩具店想卖布熊。AI 给了“糖果屋”和“布熊小铺”。他想让来的人一眼看懂，选哪张店牌？",
            "choices": [
              {
                "id": "request",
                "label": "糖果屋。"
              },
              {
                "id": "choice",
                "label": "先不写字，等 AI 来挂招牌。"
              },
              {
                "id": "reply",
                "label": "布熊小铺。"
              }
            ],
            "answer": "reply",
            "explanation": "“布熊小铺”告诉客人这里有布熊。小北可以照自己的用途挑名字。",
            "retryHint": "从两个名字里找一找，哪一个说到了店里真的有的玩具？",
            "voicePath": "assets/ai/learning-checks/ai-13-reply-method-v2.mp3"
          },
          {
            "id": "decide",
            "prompt": "AI 给小夜灯起名“太阳”。雪芽想叫它“月牙”。她下一步可以怎样完成灯牌？",
            "choices": [
              {
                "id": "maker",
                "label": "把自己选的“月牙”写上灯牌。"
              },
              {
                "id": "tool",
                "label": "再去问 AI，直到它也选“月牙”才写。"
              }
            ],
            "answer": "maker",
            "explanation": "雪芽已经有喜欢的名字，动手写牌就能完成作品。",
            "retryHint": "她已经想好自己的选择了，怎样把它用起来？",
            "voicePath": "assets/ai/learning-checks/ai-13-decide-method-v2.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-13-stage-1",
            "ai-13-stage-2"
          ],
          "prompt": "哪一句是这次 AI 给你的起名建议？",
          "transfer": "换成你折的小纸船，试着把自己的请求说给 AI 听。",
          "mode": "identify-reply"
        },
        "method": {
          "example": "小北想给纸风车写个名牌。",
          "action": "他问：“帮我的纸风车想两个名字吧。”AI 提了“小旋风”和“彩虹轮”。",
          "effect": "小北挑了“小旋风”，写在风车上。下次他也可以自己另起一个。",
          "takeaway": "告诉 AI 要帮哪件事。收到点子，再自己挑。",
          "voicePath": "assets/ai/learning-checks/ai-13-method-v2.mp3"
        }
      },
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
      "contentVersion": 2,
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
              "requestText": "请家人再带我看一次",
              "followUpPrompt": "请家人指着你选的东西，再读一遍 AI 回的名字。你能指一指，哪边是你想给它起名，哪边是 AI 想出来的名字吗？"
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
              "requestText": "我想采用",
              "route": "accept"
            },
            {
              "id": "own",
              "label": "我有自己的想法",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "我有自己的想法",
              "route": "own"
            },
            {
              "id": "check",
              "label": "还想一起看看",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "还想一起看看",
              "route": "reflect"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": true,
          "suggestedMinutes": 2,
          "id": "ai-13-stage-4",
          "decisionLoop": {
            "sourceStageId": "ai-13-stage-2"
          }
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
      "learningCheck": {
        "application": {
          "id": "application-method-v2",
          "type": "judge",
          "title": "修好门口的提醒",
          "stimulus": "小北想提醒大家轻轻关门。AI 建议写“大家真棒，明天见！”",
          "prompt": "这句少告诉了大家什么？请你改成一句真的能贴在门上的提醒。",
          "criteria": [
            "指出原建议没有说明要轻轻关门；能说清“看了这句还是不知道怎么关”也体现了问题。",
            "给出能贴在门上的简短提醒，让过门的人知道关门要轻或放慢动作。"
          ],
          "followUps": [
            "别人看完原来那句话，能知道该怎么关门吗？",
            "你会在纸条上写什么，让下一个进门的人能照着做？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-14-application-method-v2.mp3"
        },
        "goal": "我能挑一件 AI 可以帮的小事，再看看它的回答能不能用上。",
        "questions": [
          {
            "id": "suitable-help",
            "prompt": "雪芽想给外婆录一句生日祝福。哪一步可以先请会写字的 AI 帮忙？",
            "choices": [
              {
                "id": "record",
                "label": "拿起雪芽桌上的录音笔。"
              },
              {
                "id": "words",
                "label": "想一句可以说的祝福。"
              },
              {
                "id": "deliver",
                "label": "把录音笔送到外婆家。"
              }
            ],
            "answer": "words",
            "explanation": "会写字的 AI 能给雪芽一句祝福作参考。雪芽选好要说的话，再亲自录给外婆。",
            "retryHint": "哪件事可以用屏幕上回来的几个字帮上忙？"
          },
          {
            "id": "useful",
            "prompt": "小北请 AI 想一句感谢园丁的话。它回了“祝你生日快乐”。小北想表达的意思说到了吗？",
            "choices": [
              {
                "id": "revise",
                "label": "还缺一句感谢园丁的话。"
              },
              {
                "id": "ready",
                "label": "说到了，可以直接当谢词。"
              }
            ],
            "answer": "revise",
            "explanation": "“生日快乐”说的是生日。小北想感谢园丁，可以请 AI 换一句，再听听合不合适。",
            "retryHint": "小北为什么要给园丁写这句话？再听听回答里说了什么。"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-14-stage-1",
            "ai-14-stage-2"
          ],
          "prompt": "你本来想让 AI 帮什么忙？挑一句它说的话，说说这句帮到了哪里，或还缺什么。",
          "transfer": "换成给家人送祝福、写门上的小提醒，也试试这样检查。"
        },
        "method": {
          "example": "雪芽给种子盒做提醒，想让人记得浇水。AI 建议写“绿色真漂亮”。",
          "action": "她把这句话读给小北听。小北还是不知道该做什么。雪芽请 AI 加上浇水的提醒。",
          "effect": "看到新牌子“请给种子浇一点水”，小北拿来了小水壶。",
          "takeaway": "拿着建议试着用一次。别人能照着做吗？缺什么就请它补什么。",
          "voicePath": "assets/ai/learning-checks/ai-14-method-v2.mp3"
        }
      },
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
      "contentVersion": 2,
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
              "requestText": "有一句可以用",
              "route": "accept"
            },
            {
              "id": "not-yet",
              "label": "还没有帮上忙",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "还没有帮上忙",
              "route": "reflect"
            },
            {
              "id": "my-way",
              "label": "我先自己做",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "我先自己做",
              "route": "own"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-14-stage-1"
          ],
          "id": "ai-14-stage-3",
          "decisionLoop": {
            "sourceStageId": "ai-14-stage-2"
          }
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
      "learningCheck": {
        "application": {
          "id": "application-method-v2",
          "type": "share-work",
          "title": "给积木展帮个忙",
          "stimulus": "你和小北搭好了积木塔，想办一个小小的展览。",
          "prompt": "办展览时，你可以请 AI 帮哪件事？哪件事需要你亲手做？",
          "criteria": [
            "交给文字 AI 一项这次展览用得上的工作，如草拟介绍、起标题或提供摆放建议。",
            "安排一件人要亲自执行的布展动作，例如摆展品、贴介绍或带伙伴参观。"
          ],
          "followUps": [
            "在开门前，你想先从 AI 那里得到什么能用的东西？",
            "这些主意到了手里，你还要自己动手做什么？"
          ]
        },
        "goal": "我能分出哪一步可以请 AI 出主意，哪一步要人自己动手。",
        "questions": [
          {
            "id": "do-it",
            "prompt": "小北请 AI 想书架摆法，收到“把故事书放到最下面”。怎样知道自己拿书方不方便？",
            "choices": [
              {
                "id": "tool",
                "label": "再请 AI 说一遍它一定方便。"
              },
              {
                "id": "maker",
                "label": "自己摆上一本书，伸手拿一次。"
              }
            ],
            "answer": "maker",
            "explanation": "伸手拿过一次，才能知道这个位置自己够不够得着。",
            "retryHint": "AI 想了一个位置，还有谁能真的走到架子前试一试？",
            "voicePath": "assets/ai/learning-checks/ai-15-do-it-method-v2.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-15-stage-2",
            "ai-15-stage-4"
          ],
          "prompt": "回想刚才的玩具聚会。AI 提了什么点子？哪件事是你或家人动手做的？",
          "transfer": "接下来帮忙布置书架和积木展，看看每件事该由谁来做。"
        },
        "method": {
          "example": "小北想用积木围个动物园。",
          "action": "他请 AI 想两种摆法，挑了一个有小门的，然后自己把两块积木往旁边挪。",
          "effect": "小熊玩偶能从门里走过了。这一步，小北用手试过才知道。",
          "takeaway": "先分工：让 AI 出能用的点子，把动手和检查留给人。",
          "voicePath": "assets/ai/learning-checks/ai-15-method-v2.mp3"
        }
      },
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
      "contentVersion": 2,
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
              "requestText": "这一步还需要说明",
              "followUpPrompt": "和家人从上面的安排里挑一件事。谁能出主意？谁能伸手拿材料？你也可以把还不明白的那一步指出来。"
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
      "learningCheck": {
        "application": {
          "id": "application-method-v2",
          "type": "ask",
          "title": "请 AI 帮我写邀请",
          "stimulus": "周末，你想约一个伙伴一起玩。邀请谁、玩什么，都由你选。",
          "prompt": "你会怎么请 AI 帮你写邀请？让它听出来，你想邀请谁一起做什么。",
          "criteria": [
            "能听出邀请的对象；友好的虚构称呼、小伙伴或朋友都可以。",
            "说出约对方一起做的一项具体活动；请求和直接邀请都可，不要求固定称呼。"
          ],
          "followUps": [
            "这张邀请准备给谁？",
            "收到这条邀请，对方会知道你约他一起做什么吗？"
          ]
        },
        "goal": "我能告诉 AI 想请谁来做什么，再检查它有没有听清我的意思。",
        "questions": [
          {
            "id": "repair-invitation-v3",
            "prompt": "小兔收到雪芽的邀请：『小兔，周末一起来吧！』她想知道来了做什么。雪芽准备做风筝，该补哪一句？",
            "choices": [
              {
                "id": "guest",
                "label": "我邀请的就是你呀，小兔！"
              },
              {
                "id": "when",
                "label": "是这个周末哦！"
              },
              {
                "id": "activity",
                "label": "我们一起做一只风筝吧！"
              }
            ],
            "answer": "activity",
            "explanation": "听见“一起做一只风筝”，小兔就知道来了能和雪芽做什么。",
            "retryHint": "小兔已经知道雪芽在请她，也知道是周末。她还想知道来玩什么。"
          }
        ],
        "bridge": {
          "mode": "invitation-card",
          "sourceStageIds": ["ai-16-stage-5"],
          "prompt": "把这张邀请卡读给家人听，请家人猜猜，你想请谁，一起做什么。",
          "transfer": "接下来，帮雪芽补好另一张邀请卡。",
          "voicePath": "assets/ai/learning-checks/ai-16-invitation-bridge-v3.mp3"
        },
        "method": {
          "example": "雪芽想给小熊做晚安卡。她只说“帮我写点东西”，AI 写成了一篇长故事。",
          "action": "她又说：“给小熊写一句晚安的话，要能放进这张小卡。”",
          "effect": "这次只收到一句话。她把它读给小熊听，看看合不合适。",
          "takeaway": "说出要做什么、给谁用，再看收到的东西能不能用上。",
          "voicePath": "assets/ai/learning-checks/ai-16-method-v2.mp3"
        }
      },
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
      "contentVersion": 4,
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
              "requestText": "我想采用",
              "route": "accept"
            },
            {
              "id": "own",
              "label": "我有自己的想法",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "我有自己的想法",
              "route": "own"
            },
            {
              "id": "check",
              "label": "还想一起看看",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "还想一起看看",
              "route": "reflect"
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
          "voiceKey": "ai-16-stage-4:expression-v2",
          "decisionLoop": {
            "sourceStageId": "ai-16-stage-3"
          }
        },
        {
          "type": "reflect",
          "title": "完成我的邀请卡",
          "instruction": "看看你想请谁、一起做什么。挑一句或自己说，把邀请卡做出来，再读给收卡的人听。",
          "scene": "workshop",
          "homeActivity": "让家人扮演收卡的人，把卡上的话读给他听。如果他说不出你邀请谁、约他做什么，你想改哪个词？",
          "voiceKey": "ai-16-stage-5:invitation-v3",
          "voiceInstruction": "看看你想请谁、一起做什么。挑一句或自己说，把邀请卡做出来，再读给收卡的人听。",
          "invitationCard": {
            "guestStageId": "ai-16-stage-1",
            "activityStageId": "ai-16-stage-2",
            "replyStageId": "ai-16-stage-3",
            "decisionStageId": "ai-16-stage-4"
          },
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
      "learningCheck": {
        "application": {
          "id": "application-method-v2",
          "type": "revise",
          "title": "改一个不吵醒小熊的玩法",
          "stimulus": "你们正在跟着节奏拍手，可旁边的小熊睡着了。你还想接着玩。",
          "prompt": "你想请 AI 怎样改这个游戏？说出一个能马上试的动作，让 AI 知道怎样照顾小熊。",
          "criteria": [
            "说出新需要与原玩法的冲突：想继续拍手游戏，同时声音要轻或要照顾睡着的小熊；可由自己的改法明确体现。",
            "给出一个保留游戏目的、实际可以试的改变，并让 AI 接着这个方向帮忙。轻拍、改手势或其他合理替代都行。"
          ],
          "followUps": [
            "你们想继续玩，小熊在旁边睡觉，这回要留意什么？",
            "如果大家现在就开始新玩法，两只手会怎么做？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-17-application-method-v2.mp3"
        },
        "goal": "我能给原来的主意加一个需要，再检查新办法有没有顾到它。",
        "questions": [
          {
            "id": "add-condition",
            "prompt": "小北想在屋里寻宝，妹妹正在睡觉。AI 提议边找边敲鼓。小北还想玩寻宝，接下来怎样说？",
            "choices": [
              {
                "id": "louder",
                "label": "找到了就换个大鼓敲。"
              },
              {
                "id": "different",
                "label": "给我想一个新的画画游戏。"
              },
              {
                "id": "keep-change",
                "label": "还想玩寻宝，找到了用手指一指，别出声。"
              }
            ],
            "answer": "keep-change",
            "explanation": "“还想玩寻宝”留住原来的游戏，“别出声”补上了妹妹睡觉时要照顾的事。",
            "retryHint": "小北还想玩什么？住在屋里的人又需要什么？"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-17-stage-3",
            "ai-17-stage-4"
          ],
          "prompt": "你给活动加了什么条件？从刚才的玩法里找一处，说说它合不合这个条件。",
          "transfer": "要是旁边有人睡觉，怎么请 AI 改一改原来的游戏？"
        },
        "method": {
          "example": "小北想找藏起来的玩偶。AI 建议他跑着找，可是屋里刚拖过地。",
          "action": "他说：“还玩找玩偶，地有点滑，换个坐着也能玩的办法。”",
          "effect": "AI 建议一个人藏在手心，另一个人猜在哪只手里。他坐着也能玩了。",
          "takeaway": "先说还要做什么，再补上刚发现的条件。",
          "voicePath": "assets/ai/learning-checks/ai-17-method-v2.mp3"
        }
      },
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
      "contentVersion": 3,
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
              "requestText": "照顾到我的需要了",
              "route": "accept"
            },
            {
              "id": "keep",
              "label": "原来的也合适",
              "image": "assets/ai/foundations/tool.webp",
              "requestText": "原来的也合适",
              "route": "accept"
            },
            {
              "id": "not-yet",
              "label": "还要一起想一想",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "还要一起想一想",
              "route": "reflect"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-17-stage-1",
            "ai-17-stage-3"
          ],
          "id": "ai-17-stage-5",
          "decisionLoop": {
            "sourceStageId": "ai-17-stage-4"
          }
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
      "learningCheck": {
        "application": {
          "id": "application-method-v2",
          "type": "revise",
          "title": "把展览卡改成自己想要的样子",
          "stimulus": "AI 帮你的画写了一张卡：“泡泡来信：小鱼坐着月牙船送信。”",
          "prompt": "选一处留下，再选一处请 AI 改或补。你会怎样接着对它说？",
          "criteria": [
            "指明原介绍里一处自己想留下的具体内容；标题、月牙船或两者的明确指代均可。",
            "要求 AI 修改或补充一项自己选定的具体内容。可变更寄信对象、画面或语气等，和要保留的内容应相容。"
          ],
          "followUps": [
            "原来的卡上，有什么你还希望朋友看到？",
            "你会让 AI 把哪一点换成什么，或再添哪一点？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-18-application-method-v2.mp3"
        },
        "goal": "我能告诉 AI 刚才哪一部分要留着、哪一部分想接着改。",
        "questions": [
          {
            "id": "continue",
            "prompt": "AI 写了“小兔踏着月光回家”。雪芽喜欢月光，想让小兔坐船回家。接着怎样说最清楚？",
            "choices": [
              {
                "id": "continue",
                "label": "留下月光，把回家的办法换成坐船。"
              },
              {
                "id": "restart",
                "label": "再编一个晴天坐船的新故事。"
              },
              {
                "id": "vague",
                "label": "把刚才那句变一变。"
              }
            ],
            "answer": "continue",
            "explanation": "这样一说，AI 知道月光要留下，也知道这次只改小兔回家的办法。",
            "retryHint": "回到刚才那一句，雪芽喜欢哪里，想改哪里？"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-18-stage-2",
            "ai-18-stage-4"
          ],
          "prompt": "再看看展览的标题和介绍。选一小处留下，再说说你想补上什么。",
          "transfer": "接下来把这个办法用在小兔的故事和小鱼的信上。"
        },
        "method": {
          "example": "AI 写了一句：“小鸭坐船去看花。”雪芽喜欢小船，想把花换成朋友。",
          "action": "她接着说：“船留着，把去看花改成去找朋友。”",
          "effect": "读一读新句子“小鸭坐船去找朋友”。小船还在，目的地变了。",
          "takeaway": "改一处时，告诉 AI 哪一处保留，哪一处改变。",
          "voicePath": "assets/ai/learning-checks/ai-18-method-v2.mp3"
        }
      },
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
      "contentVersion": 3,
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
              "requestText": "我想采用",
              "route": "accept"
            },
            {
              "id": "own",
              "label": "我有自己的想法",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "我有自己的想法",
              "route": "own"
            },
            {
              "id": "check",
              "label": "还想一起看看",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "还想一起看看",
              "route": "reflect"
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
          "voiceKey": "ai-18-stage-5:expression-v2",
          "decisionLoop": {
            "sourceStageId": "ai-18-stage-4"
          }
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
      "learningCheck": {
        "application": {
          "id": "application-method-v2",
          "type": "ask",
          "title": "纸塔总朝一边倒",
          "stimulus": "你搭的纸塔一松手就朝一边倒。你想自己把它搭稳，AI 在旁边可以帮忙。",
          "prompt": "你会怎么告诉 AI 哪儿卡住了，请它提醒你先检查一处？听完，你准备自己怎么试？",
          "criteria": [
            "从孩子实际说的话里能定位困难或观察，如塔往一边倒、上面歪、底下晃或搭到哪一块出问题。单说“给我一点提示”无法定位。",
            "请求一项有限而可执行的帮助，例如请 AI 提醒先看哪一处、先检查哪一块；“塔歪了，先看哪块？”就表达了这个请求。无需使用“提示”或“只”字。",
            "指出自己接下来会怎样检查、比较或实际试摆，如按建议看看底下、轻轻动一块再放手。“我再试着摆摆”若明确指向该检查亦可；只说“我自己来”尚未指出动作。"
          ],
          "followUps": [
            "你的塔搭到哪里时，发生了什么？",
            "你想让 AI 先提醒你看哪里，还是把整座塔的搭法都告诉你？你会怎么问？",
            "拿到这一条提醒以后，你的手或眼睛准备做什么？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-19-application-method-v2.mp3"
        },
        "goal": "我能告诉 AI 卡在哪里，问它先检查什么，再用自己的手试一试。",
        "questions": [
          {
            "id": "clue",
            "prompt": "小北在给纸飞机画标记，两边总是画得一高一低。他想自己画。哪句话能帮他迈出下一步？",
            "choices": [
              {
                "id": "answer",
                "label": "把两个标记的位置和画法全告诉我。"
              },
              {
                "id": "clue",
                "label": "两边总是一高一低，我先对着哪一处看？"
              },
              {
                "id": "new",
                "label": "给我讲一个关于飞机的故事。"
              }
            ],
            "answer": "clue",
            "explanation": "他说出了卡点，只问先看哪里。收到提醒后，两边的标记仍由小北自己比较和调整。",
            "retryHint": "哪句话让 AI 知道小北遇到了什么，也给他留了一件可以亲手做的事？",
            "voicePath": "assets/ai/learning-checks/ai-19-clue-method-v2.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-19-stage-3",
            "ai-19-stage-6"
          ],
          "prompt": "你最后看了图上的哪条线索？指一张图，说说你为什么把它放在这里。",
          "transfer": "换个场景，试着把自己的发现说给 AI，只要能帮你走下一步的提醒。",
          "voicePath": "assets/ai/learning-checks/ai-19-bridge-method-v2.mp3"
        },
        "method": {
          "example": "雪芽找不到拼图边上的一块，同样的蓝色她已经试过好几块了。",
          "action": "她问：“这些都是蓝色的。我还可以看看哪里？提醒我看一处，我自己找。”",
          "effect": "AI 提醒她找平直的边。她把两块翻到正面，亲手试哪一块能接上。",
          "takeaway": "说出卡在哪里，请 AI 指一处可以检查的地方，再自己动手试。",
          "voicePath": "assets/ai/learning-checks/ai-19-method-v2.mp3"
        },
        "goalVoicePath": "assets/ai/learning-checks/ai-19-goal-method-v2.mp3"
      },
      "curriculumId": "glacier-ai-foundations-v2",
      "subject": "ai",
      "worldId": "glacier",
      "parkIds": [
        "preschool"
      ],
      "order": 7,
      "title": "只求一点提示，剩下我来",
      "subtitle": "卡住时可以借一点方法，不用把决定都交出去。",
      "goal": "能说出遇到的具体困难，向 AI 要一条可执行的提醒，随后自己操作和检查。",
      "description": "能说出遇到的具体困难，向 AI 要一条可执行的提醒，随后自己操作和检查。",
      "categoryId": "ai-try-check",
      "category": "一起做，也核验",
      "topic": "一起做，也核验",
      "duration": "15–20分钟",
      "contentVersion": 2,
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
          "title": "把我卡住的地方说出来",
          "instruction": "你排故事时，哪两张图有点难决定？说出卡住的地方，请工具帮你看一处。",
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
          "id": "ai-19-stage-2",
          "voiceKey": "ai-19-stage-2:method-v2",
          "requireOwnWords": true,
          "selectionHelp": "可以看看这两种帮法，再说自己的问题。已经排好了，就挑两张想再看一眼的图。",
          "customPrompt": "我想怎么向 AI 求助",
          "reflectionPrompt": "你在哪两张图之间拿不准？你希望得到怎样的一小步帮助？"
        },
        {
          "type": "live",
          "title": "请它只帮一点",
          "instruction": "核对只要一点帮助，再请工具给方法，自己的摆法留在本机。",
          "scene": "cooperate",
          "prompt": "孩子正在排列三张帽子故事图，已亲口描述想检查的地方。就孩子说到的卡点给一个可执行的观察问题或观察动作，最多两句。若只说要帮助而没有说明卡点，先问孩子想比较哪两张图。你看不到图片，也没有收到排序；不要猜图、给出完整顺序或评价孩子。",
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
          "rehearsal": "案例演练，非本次实时结果：你拿不准的两张图里，帽子各在哪里？先用手指一指。",
          "suggestedMinutes": 2,
          "id": "ai-19-stage-3",
          "expressionInput": true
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
              "requestText": "我用这一点试试",
              "route": "accept"
            },
            {
              "id": "own",
              "label": "我先自己试",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "我先自己试",
              "route": "own"
            },
            {
              "id": "different",
              "label": "想换个小提示",
              "image": "assets/ai/foundations/tool.webp",
              "requestText": "想换个小提示",
              "route": "reflect"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-19-stage-2"
          ],
          "id": "ai-19-stage-4",
          "decisionLoop": {
            "sourceStageId": "ai-19-stage-3",
            "revisionStageId": "ai-19-stage-5"
          }
        },
        {
          "type": "live",
          "title": "可选：换一种小提示",
          "instruction": "如果已经能继续，可以跳过；需要时再请工具换一个小提示。",
          "scene": "cooperate",
          "prompt": "承接本轮已核对的回应和孩子这次要调整的地方，换一条可以马上做的观察提示，限一两句。不要猜图或给出排序，不评价孩子。",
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
          "id": "ai-19-stage-5",
          "expressionInput": true
        },
        {
          "type": "reflect",
          "title": "用自己的话讲出来",
          "instruction": "回到图卡继续摆，再把你决定的故事说给家人听。",
          "scene": "story",
          "homeActivity": "请在图上指着刚才拿不准的两处，把自己的故事再讲一遍。家长可以记下孩子看了哪个线索、移动了哪张卡，或为什么保留旧顺序。若工具说出了顺序，就换一个自己的帽子结尾来讲。",
          "completionLabel": "我已经试过或说给家人听了",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-19-stage-6",
          "revisitSequenceStageId": "ai-19-stage-1"
        }
      ],
      "maxCalls": 3,
      "assessmentMode": "exploration",
      "trainingMode": "none",
      "actualTraining": false,
      "mission": "用三张图排一个自己的帽子故事。遇到拿不准的地方，试着把这个卡点说给 AI，请它指一处可以观察的地方。",
      "artifact": "一段自己排好、能指出一处先后线索的帽子故事。",
      "childOutcomes": [
        "先亲自摆三张图，找一处想核对的地方。",
        "向工具说出具体卡点，选择只借一步帮助。",
        "根据线索再看或再摆，讲出自己最后怎样决定。"
      ]
    },
    {
      "id": "ai-20",
      "learningCheck": {
        "application": {
          "id": "application-method-v2",
          "type": "verify",
          "title": "袋子里的东西看得见吗",
          "stimulus": "袋子扎紧了，外面画着一颗星。AI 说：“里面一定装着星星贴纸。”",
          "prompt": "你现在能肯定什么？还有什么得打开袋子才知道？",
          "criteria": [
            "说出至少一个确实可观察的事实，如袋口扎紧或袋子外面有星星。",
            "指出只看外面还不能确定袋里是什么，或提出需要打开再看的核对办法。"
          ],
          "followUps": [
            "你能在袋子的哪个地方，把看到的东西指给我？",
            "光看刚才指出的地方，你能知道袋子里面装的是什么吗？"
          ]
        },
        "goal": "我能指出看得见的线索，也能说出哪件事还看不出来。",
        "questions": [
          {
            "id": "find-evidence",
            "prompt": "小北看见窗外有一面旗子在风里飘。AI 说“外面一点风也没有”。哪条线索能帮小北核对这句话？",
            "choices": [
              {
                "id": "colour",
                "label": "旗子是蓝色的。"
              },
              {
                "id": "height",
                "label": "旗杆比小北高。"
              },
              {
                "id": "motion",
                "label": "旗子一直被风吹得飘起来。"
              }
            ],
            "answer": "motion",
            "explanation": "小北亲眼看到旗子被风吹动。这条线索能用来核对 AI 说的风。",
            "retryHint": "再看看旗子。它的颜色、高低和动作，哪一样跟风有关？"
          },
          {
            "id": "unknown",
            "prompt": "照片只照到一只合上的饼干罐。AI 说“里面有两块饼干”。光看这张照片，你能确定什么？",
            "choices": [
              {
                "id": "closed",
                "label": "罐盖合着，里面有几块还看不见。"
              },
              {
                "id": "two",
                "label": "里面确实有两块饼干。"
              },
              {
                "id": "empty",
                "label": "里面一块饼干都没有。"
              }
            ],
            "answer": "closed",
            "explanation": "照片里看得见罐盖。想知道饼干有几块，还得打开罐子看一看。",
            "retryHint": "手指沿着照片里拍到的地方走一圈，罐子里面拍到了吗？"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-20-stage-4",
            "ai-20-stage-5"
          ],
          "prompt": "回看盒子的图。你能指给家人看什么？关于盒子里面，还有什么是图上看不出来的？",
          "transfer": "再看看旗子、饼干罐和袋子。每次都找一找，你的判断有什么依据。"
        },
        "method": {
          "example": "图上有一只带铃铛的项圈。AI 说：“小狗就在门后。”",
          "action": "小北指给家人看：“我看见铃铛和项圈，门后没有拍到。”",
          "effect": "他可以去看看门后，再决定小狗到底在不在。",
          "takeaway": "先指给别人看你用的证据。缺的那一部分，可以留作还不知道。",
          "voicePath": "assets/ai/learning-checks/ai-20-method-v2.mp3"
        }
      },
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
      "contentVersion": 2,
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
              "requestText": "请家人一起核对",
              "followUpPrompt": "和家人一起指一指盒盖。你们有没有从图上看见盒子里面？看不见的地方，可以留下问号。"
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
      "learningCheck": {
        "application": {
          "id": "application-method-v2",
          "type": "verify",
          "title": "纸桥塌了怎么办",
          "stimulus": "AI 建议把纸条折一下搭成小桥。小北试了，一放上积木，纸桥就塌了。",
          "prompt": "你会把哪个结果告诉 AI？下一次，你想改哪里再试？",
          "criteria": [
            "讲出本次试桥的具体结果，如放上积木就塌了。",
            "选择一个可执行的改动再试，如改折法或缩短桥距。只说“再搭好一点”还没有可尝试的改动。"
          ],
          "followUps": [
            "小北把积木放到桥上以后，发生了什么？",
            "如果只动一个地方，你准备把哪里怎样改一改？"
          ]
        },
        "goal": "我能亲手试 AI 的办法，用试出来的结果决定怎么改。",
        "questions": [
          {
            "id": "try",
            "prompt": "AI 说纸桥能托住小车。小北把玩具车放上去，桥就塌了。现在怎样做能找出可用的办法？",
            "choices": [
              {
                "id": "repeat",
                "label": "再问一次 AI，把它说的话当结果。"
              },
              {
                "id": "test",
                "label": "记下桥塌了，改一下再放车试试。"
              },
              {
                "id": "pretend",
                "label": "在记录上写“桥托住小车了”。"
              }
            ],
            "answer": "test",
            "explanation": "车压塌纸桥是小北试出来的结果。折一下桥面再放车，就能比较前后有没有变化。",
            "retryHint": "刚才纸桥发生了什么？怎样才能知道改过以后会怎样？"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-21-stage-3",
            "ai-21-stage-4"
          ],
          "prompt": "你把纸卡立起来时，看到了什么？想改哪里再试？要是还没试，你打算先试哪一步？",
          "transfer": "换成一座被小车压塌的纸桥，再用试出来的结果想办法。"
        },
        "method": {
          "example": "雪芽用积木搭了个小门。AI 说小车能过去，车顶却碰到了横梁。",
          "action": "她把这个结果告诉 AI，接着只把横梁抬高一块，再推同一辆小车。",
          "effect": "这次小车过去了。比较两次，就看得出加高有没有帮忙。",
          "takeaway": "先说亲眼看到的结果，一次改一个地方，再试一遍。",
          "voicePath": "assets/ai/learning-checks/ai-21-method-v2.mp3"
        }
      },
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
      "contentVersion": 2,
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
              "requestText": "我还没有真正试过，不能说办法成功了",
              "followUpPrompt": "拿起刚才选的材料，试着让纸卡立起来。松开手后看看发生了什么，再回来选一次。"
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
      "learningCheck": {
        "application": {
          "id": "application-method-v2",
          "type": "author",
          "title": "蜗牛的小伞归谁",
          "stimulus": "小蜗牛捡到一把伞。AI 编的结尾是“小蜗牛把伞送给了瓢虫”。",
          "prompt": "你的故事怎么结束？说说你用了 AI 的哪个主意，或自己换了哪一点。",
          "criteria": [
            "给出自己决定的具体故事结尾，能听出角色最后做了什么。",
            "自己的话能指出借用或改变了候选的什么，比如留着送伞、换个得到伞的角色；照用也可以，说明自己选定了哪一处。"
          ],
          "followUps": [
            "让我们听听你讲的最后一句。最后谁做了什么？",
            "现在这个结尾，哪一点是你从刚才的建议里挑的，或者自己换的？"
          ]
        },
        "goal": "我能挑出 AI 的故事里想借的一点，把自己喜欢的结尾讲出来。",
        "questions": [
          {
            "id": "keep-own-story",
            "prompt": "小北想让蜗牛回家看星星。AI 的故事里有盏小灯，结尾是蜗牛坐火箭。小北只想借那盏灯，哪种讲法留下了他的主意？",
            "choices": [
              {
                "id": "borrow",
                "label": "蜗牛提着小灯回家，和家人一起看星星。"
              },
              {
                "id": "replace",
                "label": "蜗牛提着小灯坐火箭，飞走了。"
              },
              {
                "id": "drop",
                "label": "蜗牛空着手回家，和家人一起看星星。"
              }
            ],
            "answer": "borrow",
            "explanation": "这句留下了小北原来的结尾，又借用了他喜欢的小灯。换个孩子，可以自己定另一个结尾。",
            "retryHint": "找找小北想留的结尾，再看看他想从 AI 那里借什么。"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-22-stage-2",
            "ai-22-stage-3"
          ],
          "prompt": "讲一句你最后选的故事结尾。说说你借了哪个点子，或哪一点用了自己的想法。",
          "transfer": "接下来替蜗牛讲一个结尾，还是由你做作者。"
        },
        "method": {
          "example": "小北想讲小猫送信，AI 提了“乘气球飞去”。",
          "action": "小北喜欢气球，但想让小猫自己走。他讲：“小猫牵着气球去送信，信就在气球下面。”",
          "effect": "气球是借来的点子。怎样送信，是小北替小猫选的。",
          "takeaway": "挑出你想借的一个点子，再讲一遍你决定的版本。",
          "voicePath": "assets/ai/learning-checks/ai-22-method-v2.mp3"
        }
      },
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
      "contentVersion": 2,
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
              "requestText": "保留我的结尾",
              "route": "own"
            },
            {
              "id": "borrow",
              "label": "借用一句",
              "image": "assets/preschool/props/book.webp",
              "requestText": "借用一句",
              "route": "accept"
            },
            {
              "id": "mix",
              "label": "重新组合",
              "image": "assets/ai/foundations/cooperate.webp",
              "requestText": "重新组合",
              "route": "own"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-22-stage-2"
          ],
          "reflectionPrompt": "可以请家人记下最终决定，不需要向工具解释对错。",
          "id": "ai-22-stage-4",
          "decisionLoop": {
            "sourceStageId": "ai-22-stage-3",
            "revisionStageId": "ai-22-stage-5"
          }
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
      "learningCheck": {
        "application": {
          "id": "application-method-v2",
          "type": "revise",
          "title": "让小海豹也能拿到积木",
          "stimulus": "游戏规则是“谁先喊出来，谁就拿下一块积木”。小海豹想得慢，一直没拿到。",
          "prompt": "换一条大家能照着玩的规则。说给伙伴听：照这样玩，小海豹会怎么轮到？",
          "criteria": [
            "说出可实际执行的新规则，改变只按喊得快慢决定谁拿积木的办法。轮流、合作、计时或其他做法都可，只要具体合理。",
            "用一轮具体行动说明较慢的伙伴怎样得到参与机会，或解释新规则怎样保证双方得到机会。"
          ],
          "followUps": [
            "如果明天两个伙伴照着玩，他们应该在什么时候拿积木？",
            "照你改的规则玩一轮，小海豹会在什么时候轮到？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-23-application-method-v2.mp3"
        },
        "goal": "我能看出一条规则让谁玩不到，再改一下，让伙伴也有机会。",
        "questions": [
          {
            "id": "include",
            "prompt": "小北和小兔玩抢答。试了一轮，小北总是先说，小兔一次也没轮上。下一轮试哪条规则能让两人都有机会？",
            "choices": [
              {
                "id": "speed",
                "label": "把抢答的时间再缩短。"
              },
              {
                "id": "score",
                "label": "先开口的人多得一分。"
              },
              {
                "id": "turns",
                "label": "一人答一次，轮流开口。"
              }
            ],
            "answer": "turns",
            "explanation": "轮流开口时，小兔也有自己的机会。再玩一轮，就能看看这条规则有没有帮到她。",
            "retryHint": "刚才哪位伙伴一直在等？怎样给小兔也留一次开口的机会？"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-23-stage-2",
            "ai-23-stage-4"
          ],
          "prompt": "看看开头选的需要。试玩时，哪条规则管用了，或需要改改？要是还没试，你想先试哪条规则？",
          "transfer": "换成两个人的抢答游戏，看看改哪条规则能让伙伴也玩上。"
        },
        "method": {
          "example": "两个人玩指颜色。谁先喊谁来指，小北连指三次，伙伴都没轮到。",
          "action": "他们改成谁拿着蓝卡谁来指，指一次就把卡传过去，然后又玩了一轮。",
          "effect": "两个人都拿到了蓝卡，也都当了一次出题人。",
          "takeaway": "看谁在游戏里遇到了困难，改一条规则，再玩一轮检查。",
          "voicePath": "assets/ai/learning-checks/ai-23-method-v2.mp3"
        }
      },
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
      "contentVersion": 2,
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
              "requestText": "我还没有真正试玩，不能说游戏已经可行",
              "followUpPrompt": "找个伙伴，照刚才的规则各玩一轮。看看两个人有没有机会参与，再回来选这次的发现。"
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
      "learningCheck": {
        "application": {
          "id": "application-method-v2",
          "type": "share-work",
          "title": "玩具角的新作品",
          "stimulus": "你要给玩具角添一样自己做的小东西，可以做牌子、编小书，也可以另想一个。",
          "prompt": "你想做什么？哪一小步请 AI 帮，哪一小步你自己来？",
          "criteria": [
            "确定一件要给玩具角制作的具体作品，能听出想做什么。",
            "给 AI 指定一小项与该作品有关、该文字工具可以做的工作。",
            "给自己安排一项与这件作品直接有关的制作、检查或使用动作。"
          ],
          "followUps": [
            "你想给玩具角添一样什么？",
            "做这个作品时，你想让 AI 帮哪一小步？",
            "从 AI 拿到这份帮助之后，你自己的手要做什么？"
          ]
        },
        "goal": "我能选出自己想做的事，只把需要帮忙的一步交给 AI。",
        "questions": [
          {
            "id": "plan-project",
            "prompt": "雪芽想自己画一张找宝藏的地图，只缺一句起点提示。她该怎样向 AI 求助？",
            "choices": [
              {
                "id": "whole",
                "label": "帮我定路线，画完地图，再把提示写好。"
              },
              {
                "id": "step",
                "label": "请想一句起点提示，路怎么走由我来画。"
              },
              {
                "id": "other",
                "label": "帮我想一个找宝藏以外的新游戏。"
              }
            ],
            "answer": "step",
            "explanation": "AI 可以提供一句提示。雪芽还能亲自画路线，决定宝藏要藏在哪里。",
            "retryHint": "雪芽已经决定自己做哪一步？还缺哪一点帮助？"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-24-stage-1",
            "ai-24-stage-3"
          ],
          "prompt": "说说你做了什么作品。AI 具体帮了哪一小步？还有哪一步是你自己做的？",
          "transfer": "接下来为宝藏地图和玩具角做计划，也由你来分工。"
        },
        "method": {
          "example": "雪芽想做一张贴在玩具筐上的小牌子。",
          "action": "她请 AI 帮忙想一句提醒，自己挑了“玩好送我回家”，又画上积木，贴到筐上。",
          "effect": "小北看了图，把积木放回这个筐。雪芽看到自己的牌子用上了。",
          "takeaway": "给作品定个小目标，请 AI 帮一小步，做出来给别人用一次。",
          "voicePath": "assets/ai/learning-checks/ai-24-method-v2.mp3"
        }
      },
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
      "contentVersion": 3,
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
              "requestText": "我想采用",
              "route": "accept"
            },
            {
              "id": "own",
              "label": "我有自己的想法",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "我有自己的想法",
              "route": "own"
            },
            {
              "id": "check",
              "label": "还想一起看看",
              "image": "assets/ai/materials-evidence.webp",
              "requestText": "还想一起看看",
              "route": "reflect"
            }
          ],
          "localOnly": true,
          "suggestedMinutes": 3,
          "compareDraftStageIds": [
            "ai-24-stage-1",
            "ai-24-stage-2"
          ],
          "reflectionPrompt": "这份取舍先留本机；下一步想交给工具的修改，需要在那里重新说明并确认。",
          "id": "ai-24-stage-4",
          "decisionLoop": {
            "sourceStageId": "ai-24-stage-3",
            "revisionStageId": "ai-24-stage-5"
          }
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
  for (const course of curriculum.courses) {
    course.learningCheck.goalVoicePath ??= 'assets/ai/learning-checks/'+course.id+'-goal.mp3';
    course.learningCheck.bridge.voicePath ??= 'assets/ai/learning-checks/'+course.id+'-bridge.mp3';
    course.learningCheck.application.voicePath ??= 'assets/ai/learning-checks/'+course.id+'-application.mp3';
    for (const question of course.learningCheck.questions) {
      question.voicePath ??= 'assets/ai/learning-checks/'+course.id+'-'+question.id+'.mp3';
    }
  }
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
