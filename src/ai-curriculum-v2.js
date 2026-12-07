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
          "id": "application-use-v3",
          "type": "ask",
          "title": "给纸飞机再想个名字",
          "stimulus": "你的纸飞机会绕圈。AI 上次给它起名叫“直直飞”。你想听一个能让人想到它怎么飞的名字。",
          "prompt": "你会怎样请 AI 再帮你起名？",
          "criteria": [
            "围绕这架飞机继续要一个名字；在这个问答里直接说“取个……”或“换成……”都算。",
            "让名字体现飞行的样子，如转弯、兜圈、绕回来，或直接提出一个有这种意思的新名字。无需一个特定词或固定句式。"
          ],
          "followUps": [
            "你希望 AI 帮这架飞机想什么？",
            "把飞机飞过的样子说给 AI 听，它能照着这个特点起名吗？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-13-application-use-v3.mp3"
        },
        "goal": "我能指出哪句是人提的请求，哪句是 AI 回的主意，再自己决定用不用。",
        "activityPurpose": "帽子、杯子、冰屋都可以选。你选哪样，AI 就给哪样想名字。等名字回来，你来决定用不用。",
        "questions": [
          {
            "id": "crayon-bin",
            "prompt": "蜡笔和积木分开收。AI 给蜡笔盒起名叫“小彩虹”。新同学来收拾，哪张标签能帮他把蜡笔放对盒子？",
            "choices": [
              {
                "id": "handle",
                "label": "小彩虹，轻轻放。",
                "retryHint": "“轻轻放”告诉新同学怎样放。再找一张能告诉他里面收什么的标签。"
              },
              {
                "id": "contents",
                "label": "小彩虹，蜡笔的家。"
              },
              {
                "id": "tidy",
                "label": "小彩虹，用完放回来。",
                "retryHint": "这能提醒人收拾。第一次来的人还需要知道该把什么放回来。"
              }
            ],
            "answer": "contents",
            "explanation": "“蜡笔的家”让人一看就知道放什么。你可以沿用 AI 的名字，再添上有用的话。",
            "retryHint": "新同学没看过盒子里面，哪几个字能让他知道该放什么？",
            "voicePath": "assets/ai/learning-checks/ai-13-crayon-bin.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-13-stage-1",
            "ai-13-stage-2"
          ],
          "mode": "practice-product",
          "title": "贴一张别人看得懂的名牌",
          "prompt": "把你选的物品和最后想用的名字连起来，念成一张名牌，让没看到东西的人也知道是谁叫这个名字。AI 想的名字可以用，也可以换。",
          "transfer": "换成教室里的收纳盒，试试怎样让名字帮人放对东西。",
          "voicePath": "assets/ai/learning-checks/ai-13-bridge-use-v3.mp3",
          "witness": "听孩子念完，我能说出这张名牌属于什么东西、孩子想叫它什么。",
          "completedInStage": "ai-13-stage-5"
        },
        "method": {
          "example": "小北想给纸风车写个名牌。",
          "action": "他问：“帮我的纸风车想两个名字吧。”AI 提了“小旋风”和“彩虹轮”。",
          "effect": "小北挑了“小旋风”，写在风车上。下次他也可以自己另起一个。",
          "takeaway": "告诉 AI 要帮哪件事。收到点子，再自己挑。",
          "voicePath": "assets/ai/learning-checks/ai-13-method-v2.mp3"
        },
        "guide": {
          "method": "先告诉 AI 你给什么起名，听完它的主意，再挑自己想写的名字。",
          "tryIt": "把你选的东西放在名字卡旁边，念一遍卡上的名字。",
          "check": "看看你写下的名字，是用了 AI 的，还是自己换的。",
          "voicePath": "assets/ai/learning-checks/ai-13-guide-use-v3.mp3"
        },
        "extraApplications": [
          {
            "id": "application-use-b-v4",
            "type": "ask",
            "title": "挑一句开场白",
            "stimulus": "轮到你让手偶小熊出场。AI 想了两句：“我的肚子在打鼓！”和“谁把月亮藏起来了？”你也可以另想一句。",
            "prompt": "让小熊开口，再告诉搭档，你用了哪个主意。",
            "criteria": [
              "说出一条小熊能在台上说的开场白。可直接选、改写、拼合或自创，任一种风格都行。",
              "表达孩子自己的取舍。说“我选……”并引述台词、说“我改成……”并给出台词，或明确这是自己想的，都能同时交代台词和选择。无需解释为什么喜欢。"
            ],
            "followUps": [
              "小熊上台后第一句要说什么？",
              "这句台词你是直接选的、改过的，还是自己想的？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-13-use-b-v4.mp3"
          },
          {
            "id": "application-use-c-v4",
            "type": "ask",
            "title": "给一阵声音配名字",
            "stimulus": "你抖一抖装着米粒的小纸筒，发出很轻的沙沙声。你要给它录一段声音介绍。",
            "prompt": "你想请 AI 替这阵声音做什么？再说一个由你决定放进介绍里的名字。",
            "criteria": [
              "请工具为这阵声音提供名字或命名灵感；一句“再帮我想个名字”也可以。",
              "亲自挑选或创造一个具体名字用于介绍。响亮、安静、拟声或奇特名字都可，名字的好坏不评分。"
            ],
            "followUps": [
              "介绍还没取名，你想请 AI 帮哪一小步？",
              "播给大家时，你会把这阵声音叫作什么？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-13-use-c-v4.mp3"
          }
        ]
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
      "contentVersion": 4,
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
              "requestText": "请给红帽子起一个新名字。"
            },
            {
              "id": "cup",
              "label": "小杯子",
              "image": "assets/preschool/props/cup.webp",
              "requestText": "请给小杯子起一个新名字。"
            },
            {
              "id": "house",
              "label": "小冰屋",
              "image": "assets/ai/ice-house.webp",
              "requestText": "请给小冰屋起一个新名字。"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-13-stage-1",
          "planEntry": "card-or-words"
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
          "matchReply": true,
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
          "title": "让别人认出我的名牌",
          "instruction": "把物品和名字连起来，念给没看见它的家人听。请他指认这个名字属于什么。",
          "scene": "workshop",
          "homeActivity": "用纸卡画出课程物品，留下最终名字。指出名字由谁决定、卡片由谁做。",
          "localOnly": true,
          "suggestedMinutes": 4,
          "id": "ai-13-stage-5",
          "voiceInstruction": "把物品和名字连起来，念给没看见它的家人听。请他指认这个名字属于什么。",
          "voiceKey": "ai-13-stage-5:trial-v4",
          "trial": {
            "sources": [
              {
                "id": "ai-13-stage-1",
                "label": "我给它起名"
              },
              {
                "id": "ai-13-stage-2",
                "label": "AI 想的名字"
              },
              {
                "id": "ai-13-stage-4",
                "label": "我最后的决定"
              }
            ],
            "options": [
              {
                "id": "a",
                "label": "家人认出了这件东西",
                "feedback": "这张名牌可以用了。把你最后决定的名字贴在物品旁。"
              },
              {
                "id": "b",
                "label": "家人猜成了别的东西",
                "feedback": "在名字旁加上物品的名称，再念给他听。"
              },
              {
                "id": "c",
                "label": "我自己试读",
                "feedback": "把物品盖起来，读读名牌，看哪几个字能让人认出它。"
              }
            ]
          }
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
          "id": "application-use-v3",
          "type": "judge",
          "title": "给下一组留一张纸条",
          "stimulus": "桌上的拼图，边框拼好了，中间还空着。AI 写的纸条是“这幅拼图真好玩！”下一组想接着拼。",
          "prompt": "你会在桌上留下什么话，让下一组一来就知道从哪儿接手？",
          "criteria": [
            "给下一组一条能用的线索，指出中间还要拼、边框已好请从里面接着拼，或提供与现状相符的可操作起点。",
            "内容与桌上事实相容；一句话、短语、方向词都可以。不要求评价 AI、重复题干或声明原来哪里错。"
          ],
          "followUps": [
            "现在桌上已经拼好了哪一块？",
            "下一组看到你留下的话，第一块拼图可以往哪里放？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-14-application-use-v3.mp3"
        },
        "goal": "我能挑一件 AI 可以帮的小事，再看看它的回答能不能用上。",
        "questions": [
          {
            "id": "coat-hook",
            "prompt": "小北总把外套落在教室。AI 帮他想了三张贴在门边的提醒。哪张让他走到门口就能做一件有用的事？",
            "choices": [
              {
                "id": "weather",
                "label": "看看窗外，今天穿得暖不暖？",
                "retryHint": "看天气能帮你挑衣服，可外套可能还挂在教室。"
              },
              {
                "id": "hang",
                "label": "进教室时，把外套挂整齐。",
                "retryHint": "这在进门时有用。小北遇到的麻烦是在要出门时。"
              },
              {
                "id": "check-hook",
                "label": "要走啦！去衣钩看看你的外套。"
              }
            ],
            "answer": "check-hook",
            "explanation": "到了门口就去衣钩看一眼，小北能当场检查外套还在不在。",
            "retryHint": "把自己想成正要出门的小北。读完哪张纸条，你知道要去哪里看看？",
            "voicePath": "assets/ai/learning-checks/ai-14-coat-hook.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-14-stage-1",
            "ai-14-stage-2"
          ],
          "mode": "practice-product",
          "title": "留下能用的那一句",
          "prompt": "从 AI 刚才的回复里，留一句你今天用得上的话。要是还用不上，就改成你真的会说、会照着做的那一句。",
          "transfer": "把办法用到教室的小纸条上，看看别人能不能照着做。",
          "voicePath": "assets/ai/learning-checks/ai-14-bridge-use-v3.mp3",
          "witness": "孩子留下或改出了一句真正用得上的话，并照着说或做了一次。",
          "completedInStage": "ai-14-stage-5"
        },
        "method": {
          "example": "雪芽给种子盒做提醒，想让人记得浇水。AI 建议写“绿色真漂亮”。",
          "action": "她把这句话读给小北听。小北还是不知道该做什么。雪芽请 AI 加上浇水的提醒。",
          "effect": "看到新牌子“请给种子浇一点水”，小北拿来了小水壶。",
          "takeaway": "拿着建议试着用一次。别人能照着做吗？缺什么就请它补什么。",
          "voicePath": "assets/ai/learning-checks/ai-14-method-v2.mp3"
        },
        "guide": {
          "method": "念一念或试一试 AI 给的办法，看看它能不能帮你完成刚才选的事。",
          "tryIt": "选一句想用的话说出来，或者按它说的玩一小步。",
          "check": "如果用到一半卡住，指出卡在哪一步；用得上，就留下那句。",
          "voicePath": "assets/ai/learning-checks/ai-14-guide-use-v3.mp3"
        },
        "extraApplications": [
          {
            "id": "application-use-b-v4",
            "type": "judge",
            "title": "让人找对集合点",
            "stimulus": "要去草地听故事。AI 写下“春风真舒服！”迟来的同伴看完还在找大家。",
            "materials": [
              {
                "label": "老师的消息",
                "text": "大家已从门口出发，在草地的大树旁集合。"
              }
            ],
            "prompt": "给迟来的同伴留一句语音，他听完可以去哪儿找大家？",
            "criteria": [
              "给出可直接照着去的地点，即大树旁；用“树边”“那棵大树下”等准确说法都算。",
              "明确这是让迟来的同伴找到大家的指引；“来大树边找我们”能同时证明两项。可以保留原稿中和任务相容的词。"
            ],
            "followUps": [
              "老师最后把大家领到哪儿了？",
              "他一听完这句话，知道该往哪里走吗？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-14-use-b-v4.mp3"
          },
          {
            "id": "application-use-c-v4",
            "type": "judge",
            "title": "把点心牌挂对",
            "stimulus": "准备分享点心。AI 给两盘点心想了名字叫“太阳”和“月亮”。有人只想拿咸的，看着两个名字站住了。",
            "materials": [
              {
                "label": "做点心的人说",
                "text": "圆饼是甜的，方饼是咸的。"
              }
            ],
            "prompt": "你会怎样改一块或两块牌子，让他自己拿对？",
            "criteria": [
              "把能识别咸味的信息和正确的那盘联系起来。可只标方饼是咸的，或清楚标明圆饼甜、另一盘咸。",
              "牌子可直接给来拿点心的人使用，短词、图示说明或完整句都可；明确把“咸”放到方饼那盘就已满足，不要求重命名两盘。"
            ],
            "followUps": [
              "两盘里，哪种形状的饼是咸的？",
              "把你准备放上去的牌子念给来拿点心的人听。"
            ],
            "voicePath": "assets/ai/learning-checks/ai-14-use-c-v4.mp3"
          }
        ]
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
      "contentVersion": 4,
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
              "requestText": "介绍靴子的用途"
            },
            {
              "id": "thanks",
              "label": "把谢谢说得亲切",
              "image": "assets/ai/foundations/roles.webp",
              "requestText": "把谢谢说得亲切"
            },
            {
              "id": "game",
              "label": "想个桌边小游戏",
              "image": "assets/ai/covers/ai-05.webp",
              "requestText": "想个桌边小游戏"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-14-stage-1",
          "planEntry": "card-or-words"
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
          "title": "把一句建议用起来",
          "instruction": "从刚才的建议中挑一句，像真的在介绍、道谢或玩游戏那样试一次。做到哪里了？",
          "scene": "workshop",
          "homeActivity": "介绍靴子的用途、表达一句感谢，或按建议试一轮纸笔小游戏。可以不用建议，说明自己的做法。",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-14-stage-4",
          "voiceInstruction": "从刚才的建议中挑一句，像真的在介绍、道谢或玩游戏那样试一次。做到哪里了？",
          "voiceKey": "ai-14-stage-4:trial-v4",
          "trial": {
            "sources": [
              {
                "id": "ai-14-stage-1",
                "label": "我想做的事"
              },
              {
                "id": "ai-14-stage-2",
                "label": "AI 给的建议"
              }
            ],
            "options": [
              {
                "id": "a",
                "label": "照这句话就能做",
                "feedback": "把刚才真正用到的那一句留下。"
              },
              {
                "id": "b",
                "label": "做到一半卡住了",
                "feedback": "找到让你卡住的词，下一步给它换个说法。"
              },
              {
                "id": "c",
                "label": "我想用自己的说法",
                "feedback": "先把你会说的那一句念出来，留给下一步。"
              }
            ]
          }
        },
        {
          "type": "reflect",
          "title": "给下一个使用者留一句话",
          "instruction": "想起刚才做到哪一步。替下一个要做同一件事的人留一句他能直接用的话，念给家人听。",
          "scene": "roles",
          "homeActivity": "家长记录一个孩子主动提出的新需要，不要求背出功能名称。",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-14-stage-5",
          "voiceInstruction": "想起刚才做到哪一步。替下一个要做同一件事的人留一句他能直接用的话，念给家人听。",
          "voiceKey": "ai-14-stage-5:trial-v4",
          "trial": {
            "sources": [
              {
                "id": "ai-14-stage-1",
                "label": "原来的任务"
              },
              {
                "id": "ai-14-stage-2",
                "label": "原建议"
              },
              {
                "id": "ai-14-stage-4",
                "label": "我试过的结果"
              }
            ],
            "options": [
              {
                "id": "a",
                "label": "对方知道怎样开始",
                "feedback": "留下这句话，下一位伙伴能接着做了。"
              },
              {
                "id": "b",
                "label": "对方还得问我做什么",
                "feedback": "把该做的第一件事加进你的话，再念一次。"
              },
              {
                "id": "c",
                "label": "我先自己照着试读",
                "feedback": "想象第一次听到这句话，指一指你会先做哪一步。"
              }
            ]
          }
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
          "id": "application-use-v3",
          "type": "share-work",
          "title": "和 AI 一起开故事角",
          "stimulus": "今天你负责开故事角。桌上有绘本、纸和笔，AI 可以在屏幕上给你出主意。",
          "prompt": "说一个你能和 AI 合作完成的小安排，让第一个来听故事的伙伴用得上。",
          "criteria": [
            "同一个安排里，能看出 AI 可以用文字给什么帮助，例如提讲法、想标题、拟招牌或建议摆法。",
            "能看出人会怎样把这个帮助用起来，例如写出来摆好、讲一段、照建议摆书或试读给伙伴。两者接得上即可，接受省略称呼和合理的不同分工。"
          ],
          "followUps": [
            "准备故事角的时候，哪样东西或哪个主意可以先请 AI 帮你想？",
            "拿到这个主意后，你会在桌边做什么，让来的人用得上？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-15-application-use-v3.mp3"
        },
        "goal": "我能分出哪一步可以请 AI 出主意，哪一步要人自己动手。",
        "questions": [
          {
            "id": "book-display",
            "prompt": "AI 建议把新绘本立起来，封面朝外。小北要确认书能站稳，好让大家来看。先试哪一步？",
            "choices": [
              {
                "id": "stand",
                "label": "摆上一本，松开手看它会不会倒。"
              },
              {
                "id": "picture",
                "label": "先画张书站在桌上的样子。",
                "retryHint": "画图能帮你选摆法。试试真书，才能看看手一松会发生什么。"
              },
              {
                "id": "instructions",
                "label": "请 AI 把摆书的步骤讲一遍。",
                "retryHint": "听步骤可以学摆法。怎样用手边的一本书检查它站得稳不稳？"
              }
            ],
            "answer": "stand",
            "explanation": "先摆一本就能试。要是手一松它就倒，可以换个支撑再试。",
            "retryHint": "哪一步会让你看到这本真书松手后的样子？",
            "voicePath": "assets/ai/learning-checks/ai-15-book-display.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-15-stage-2",
            "ai-15-stage-4"
          ],
          "mode": "practice-product",
          "title": "给帮忙的伙伴留个准备任务",
          "prompt": "给一起布置聚会的伙伴留个准备任务。照你选的活动，说清要拿什么、放到哪里，他就能来帮忙。",
          "transfer": "到了绘本角，也要有人把屏幕上的点子动手做出来。",
          "voicePath": "assets/ai/learning-checks/ai-15-bridge-use-v3.mp3",
          "witness": "我听清要准备什么、放在哪里，可以帮孩子把这一件准备好。",
          "completedInStage": "ai-15-stage-5"
        },
        "method": {
          "example": "小北想用积木围个动物园。",
          "action": "他请 AI 想两种摆法，挑了一个有小门的，然后自己把两块积木往旁边挪。",
          "effect": "小熊玩偶能从门里走过了。这一步，小北用手试过才知道。",
          "takeaway": "先分工：让 AI 出能用的点子，把动手和检查留给人。",
          "voicePath": "assets/ai/learning-checks/ai-15-method-v2.mp3"
        },
        "guide": {
          "method": "AI 能提点子；要把东西摆好，还得有人拿起来试。",
          "tryIt": "从聚会的安排里挑一件，拿一件用得上的东西摆到位。",
          "check": "看看你摆好的东西，下一位伙伴能开始玩吗？",
          "voicePath": "assets/ai/learning-checks/ai-15-guide-use-v3.mp3"
        },
        "extraApplications": [
          {
            "id": "application-use-b-v4",
            "type": "share-work",
            "title": "给花盆找个好位置",
            "stimulus": "你负责把花盆放到一张能让大家都看到的桌子上。AI 在屏幕里，可以给你出主意。",
            "prompt": "分两小步安排：请 AI 帮什么，你到教室里做什么？",
            "criteria": [
              "为工具安排能在屏幕中给出的帮助，如建议比较位置、怎么摆或怎样观察，切合让人看见花盆的任务。",
              "人亲自到场完成有关的一步，如看哪里遮住了、拿花盆试摆、让伙伴从座位看看。两步相关即可，不强求重复主语。"
            ],
            "followUps": [
              "选位置时，你想让 AI 提醒你看什么？",
              "有了这个主意，你能在教室里怎么试？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-15-use-b-v4.mp3"
          },
          {
            "id": "application-use-c-v4",
            "type": "share-work",
            "title": "替木偶开个小商店",
            "stimulus": "你想在桌上开木偶商店。AI 列了三件事：想欢迎语、把篮子摆上桌、把纸当商品摆进去。",
            "prompt": "挑一件请 AI 帮，再给自己安排一件，让第一位客人可以开始逛。",
            "criteria": [
              "选出工具在屏幕里能帮忙的事，例如想欢迎语、想货名或给摆放建议。",
              "安排由人亲手落实的一件事，如摆篮、摆纸货、挂招牌或说出欢迎语。允许孩子另行分工，只要共同服务于开店。"
            ],
            "followUps": [
              "商店开门前，有哪句话或哪个点子可以请 AI 想？",
              "有了点子，你准备好哪一件东西，客人就能开始逛？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-15-use-c-v4.mp3"
          }
        ]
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
      "contentVersion": 4,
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
              "requestText": "一起看绘本"
            },
            {
              "id": "draw",
              "label": "一起画画",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "一起画画"
            },
            {
              "id": "build",
              "label": "一起搭积木",
              "image": "assets/ai/materials-friend-b.webp",
              "requestText": "一起搭积木"
            }
          ],
          "allowCustom": true,
          "maxSelections": 2,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-15-stage-1",
          "planEntry": "card-or-words"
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
          "title": "把一件聚会用品摆到位",
          "instruction": "选一件伙伴真正会用的东西，拿起来放到合适的位置；伸手试试能不能拿到。",
          "scene": "workshop",
          "homeActivity": "在成人陪伴下用现有纸笔、绘本或积木摆好活动，允许改变AI建议。",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-15-stage-4",
          "voiceInstruction": "选一件伙伴真正会用的东西，拿起来放到合适的位置；伸手试试能不能拿到。",
          "voiceKey": "ai-15-stage-4:trial-v4",
          "trial": {
            "sources": [
              {
                "id": "ai-15-stage-1",
                "label": "我选的聚会"
              },
              {
                "id": "ai-15-stage-2",
                "label": "AI 的安排"
              }
            ],
            "options": [
              {
                "id": "a",
                "label": "一伸手就能拿到",
                "feedback": "记住你把它放在哪里，等会儿告诉伙伴。"
              },
              {
                "id": "b",
                "label": "挪了位置才拿到",
                "feedback": "留住你刚换的好位置。"
              },
              {
                "id": "c",
                "label": "手边没有这件东西",
                "feedback": "用一张纸代表它，指一指你想放的位置。"
              }
            ]
          }
        },
        {
          "type": "reflect",
          "title": "给帮手留一条布置指令",
          "instruction": "照你刚才试过的位置，告诉伙伴要拿什么、摆在哪里。让他照你的话摆一遍。",
          "scene": "roles",
          "homeActivity": "孩子指出一项自己的选择或行动；家长可代记，不考术语。",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-15-stage-5",
          "voiceInstruction": "照你刚才试过的位置，告诉伙伴要拿什么、摆在哪里。让他照你的话摆一遍。",
          "voiceKey": "ai-15-stage-5:trial-v4",
          "trial": {
            "sources": [
              {
                "id": "ai-15-stage-1",
                "label": "我们要办的聚会"
              },
              {
                "id": "ai-15-stage-4",
                "label": "我刚才摆放的结果"
              }
            ],
            "options": [
              {
                "id": "a",
                "label": "伙伴一下就摆对了",
                "feedback": "这句话能分给人做，留下当作分工便条。"
              },
              {
                "id": "b",
                "label": "伙伴先问我放在哪里",
                "feedback": "指明位置，或加一个能找得到的标志。"
              },
              {
                "id": "c",
                "label": "我当伙伴，自己照着摆",
                "feedback": "你能照着这句话找到物品和位置，就能把任务交出去。"
              }
            ]
          }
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
          "id": "application-use-v3",
          "type": "ask",
          "title": "给美术角写张小纸条",
          "stimulus": "小朋友画完画，常常找不到彩笔的家。桌上有两只杯子，蓝杯收彩笔，红杯收剪刀。",
          "prompt": "你会怎样请 AI 帮新来的小朋友写张还笔的纸条？",
          "criteria": [
            "纸条是给还笔的小朋友看的，能看懂的直接提醒或为他们写纸条的请求都可以；不用重复受众的名字。",
            "让人知道画完该把彩笔放到蓝杯。接受指明有何用处的标签、直接给读者的提醒或给 AI 的制作要求；不必提红杯或使用固定句式。"
          ],
          "followUps": [
            "你希望用完彩笔的人能照纸条做什么？",
            "新来的小朋友看到两个杯子，他能听出要放到哪个里面吗？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-16-application-use-v3.mp3"
        },
        "goal": "我能告诉 AI 想请谁来做什么，再检查它有没有听清我的意思。",
        "questions": [
          {
            "id": "seed-invite",
            "prompt": "小禾想请伙伴一起种豆子。AI 已经替她写了“小熊，来花园吧！”哪一句补上后，小熊出门就知道该带什么来？",
            "choices": [
              {
                "id": "meeting",
                "label": "我在花园门口等你。",
                "retryHint": "这告诉小熊去哪儿碰头。想想它出门前还要挑什么带上。"
              },
              {
                "id": "bring-seeds",
                "label": "带几颗豆子来，我们一起种吧。"
              },
              {
                "id": "time",
                "label": "我们吃过点心就出发。",
                "retryHint": "这告诉小熊什么时候去。它还不知道来了一起做什么、该带什么。"
              }
            ],
            "answer": "bring-seeds",
            "explanation": "听见“带几颗豆子来，我们一起种”，小熊就能拿上豆子再出门。",
            "retryHint": "如果你是小熊，哪句话能帮你把要用的东西装进口袋？",
            "voicePath": "assets/ai/learning-checks/ai-16-seed-invite.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-16-stage-5"
          ],
          "mode": "practice-product",
          "title": "给来做客的伙伴补个口信",
          "prompt": "刚收到你邀请的伙伴问：“我要带什么来？”照卡上的活动给它回个口信。你也可以告诉它东西已经准备好了。",
          "transfer": "再给故事里的伙伴传个口信，只靠你说的话让对方知道要做什么。",
          "voicePath": "assets/ai/learning-checks/ai-16-bridge-use-v3.mp3",
          "witness": "听了孩子的口信，我知道去参加活动要带什么，或现场已经准备好了什么。"
        },
        "method": {
          "example": "雪芽想给小熊做晚安卡。她只说“帮我写点东西”，AI 写成了一篇长故事。",
          "action": "她又说：“给小熊写一句晚安的话，要能放进这张小卡。”",
          "effect": "这次只收到一句话。她把它读给小熊听，看看合不合适。",
          "takeaway": "说出要做什么、给谁用，再看收到的东西能不能用上。",
          "voicePath": "assets/ai/learning-checks/ai-16-method-v2.mp3"
        },
        "guide": {
          "method": "请 AI 帮你写话时，说清这句话给谁听、想请对方做什么。",
          "tryIt": "把你做的邀请读给家人听，先把图卡遮起来。",
          "check": "只听你的邀请，家人能说出邀请谁、一起做什么吗？",
          "voicePath": "assets/ai/learning-checks/ai-16-guide-use-v3.mp3"
        },
        "extraApplications": [
          {
            "id": "application-use-b-v4",
            "type": "ask",
            "title": "请客人给种子浇水",
            "stimulus": "周末轮到哥哥照顾你刚种的豆子。你想请 AI 帮忙写一条给哥哥的提醒。",
            "prompt": "跟 AI 说一句，让它知道提醒写给谁、提醒他怎样照顾豆子。",
            "criteria": [
              "把提醒的对象说明白，可直接对哥哥说，也可要求 AI 替自己给哥哥写话。",
              "说出具体照顾动作，例如为豆子浇水或先看看土干不干。对象和任务可以在一句称呼加动作里同时体现，无需额外规定用量。"
            ],
            "followUps": [
              "谁会读这张提醒？",
              "读完以后，你希望他为豆子做哪一件事？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-16-use-b-v4.mp3"
          },
          {
            "id": "application-use-c-v4",
            "type": "ask",
            "title": "录一条排练通知",
            "stimulus": "两组伙伴共用活动室。今天只请唱歌组来试唱，跳舞组照常在原教室练。",
            "prompt": "给 AI 留一条录音要求，或者直接念出通知，让该来的伙伴知道来做什么。",
            "criteria": [
              "能确定此次要叫的是唱歌组。称呼、歌队、唱歌的小伙伴等同义说法均可。不需要特意排除另一组。",
              "清楚说出他们要来活动室试唱或排练歌曲。用自己的招呼语，或完整交代给 AI 的要求都可以。"
            ],
            "followUps": [
              "听通知的是哪一组伙伴？",
              "他们要到哪里做哪件事？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-16-use-c-v4.mp3"
          }
        ]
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
      "contentVersion": 6,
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
          "instruction": "想把邀请送给谁？点一张伙伴卡，也可以自己说一个名字。",
          "scene": "story",
          "choices": [
            {
              "id": "seal",
              "label": "小海豹",
              "image": "assets/ai/seal.webp",
              "requestText": "小海豹"
            },
            {
              "id": "bear",
              "label": "小北",
              "image": "assets/ai/xiaobei.webp",
              "requestText": "小北"
            },
            {
              "id": "fox",
              "label": "雪芽",
              "image": "assets/ai/xueya.webp",
              "requestText": "雪芽"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-16-stage-1",
          "voiceInstruction": "想把邀请送给谁？点一张伙伴卡，也可以自己说一个名字。",
          "voiceKey": "ai-16-stage-1:choose-or-say",
          "customPrompt": "我想邀请别人",
          "selectionHelp": "",
          "reflectionPrompt": "想把邀请送给谁？",
          "planEntry": "card-or-words"
        },
        {
          "type": "plan",
          "title": "一起做哪件事",
          "instruction": "想请伙伴做什么？点一张活动卡，也可以说自己的主意。",
          "scene": "cooperate",
          "choices": [
            {
              "id": "draw",
              "label": "一起画画",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "一起画画"
            },
            {
              "id": "puzzle",
              "label": "一起玩拼图",
              "image": "assets/ai/covers/ai-05.webp",
              "requestText": "一起玩拼图"
            },
            {
              "id": "read",
              "label": "一起看绘本",
              "image": "assets/preschool/props/book.webp",
              "requestText": "一起看绘本"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-16-stage-2",
          "voiceInstruction": "想请伙伴做什么？点一张活动卡，也可以说自己的主意。",
          "voiceKey": "ai-16-stage-2:choose-or-say",
          "customPrompt": "我有别的活动",
          "selectionHelp": "",
          "reflectionPrompt": "你想邀请伙伴做什么？",
          "planEntry": "card-or-words"
        },
        {
          "type": "live",
          "title": "把目的说清楚再提交",
          "instruction": "可以画一画，再核对自己的话，请工具帮你写邀请。",
          "scene": "cooperate",
          "prompt": "根据孩子选中或自己说出的邀请对象和活动，给一句简短友好的邀请。选中的图卡表示这一轮实际选择，保留孩子亲自说出的其他内容；不加真实姓名、地址或约定。如果本次附有孩子确认的黑白草图，只把实际线条当观察材料，不从黑白图猜真实颜色；颜色只用孩子明确说明的信息。图中意图以孩子自己的解释为准，看不清或信息不足时只问一个简短开放问题，不强迫先猜，也不为了练习制造误解。不按画得像不像、是否识别成功给孩子评分，不声称生成了图片。",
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
          "requestHelp": "前面选的卡或自己说的话会带上，可以再补一句；画不画由你决定。只发送本步预览并确认的草图。",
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
          "id": "application-use-v3",
          "type": "revise",
          "title": "给借来的书做记号",
          "stimulus": "你想记住绘本读到了哪一页。AI 建议在那一页画颗星。书是借来的，得原样还回去。",
          "prompt": "你会怎样请 AI 换个办法，让你下次还能找到这一页？",
          "criteria": [
            "仍然要找回读到的那一页，提出兼顾归还时书本完好的要求，或给出能解决两件事的具体办法。",
            "接受说限制而请 AI 想办法，也接受夹张纸、另记页码等可行做法。可用上文代词；不要求说出“书签”或解释原建议。"
          ],
          "followUps": [
            "下次再打开书，你希望找到什么？",
            "如果不在书里留下痕迹，还可以怎么记住这个位置？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-17-application-use-v3.mp3"
        },
        "goal": "我能告诉人工智能，游戏要照顾谁、有什么需求，再试试改过的玩法。",
        "questions": [
          {
            "id": "picture-story",
            "prompt": "两个孩子想轮流接故事。AI 提议“抽一张字条，读出来再接一句”，可其中一个还不识字。改哪一步，两个人都能接着讲？",
            "choices": [
              {
                "id": "shorter",
                "label": "把字条写短些，每张只写两个字。",
                "retryHint": "字变少了，可轮到还不识字的伙伴时，他怎么知道抽到了什么？"
              },
              {
                "id": "one-teller",
                "label": "让认字的伙伴把两个人的故事都讲完。",
                "retryHint": "故事能讲完，可另一位伙伴还没轮到接一句。"
              },
              {
                "id": "use-pictures",
                "label": "把字条换成画着小东西的卡，轮流抽、轮流讲。"
              }
            ],
            "answer": "use-pictures",
            "explanation": "换成能看懂的画，两个人都能接一句，原来轮流讲故事的玩法也留下了。",
            "retryHint": "试着想象轮到还不识字的小朋友时，他怎么知道从哪里往下讲？",
            "voicePath": "assets/ai/learning-checks/ai-17-picture-story.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-17-stage-3",
            "ai-17-stage-4"
          ],
          "mode": "practice-product",
          "title": "给新伙伴写第一步玩法",
          "prompt": "新伙伴也要加入你刚才的游戏。教他怎么迈出第一步，让他一上来就能顾到你加的条件。",
          "transfer": "换一个伙伴或换一样材料，原来的办法也可以改一小处接着用。",
          "voicePath": "assets/ai/learning-checks/ai-17-bridge-use-v3.mp3",
          "witness": "我照着孩子教的第一步做，能参加游戏，也顾到了新加的条件。",
          "completedInStage": "ai-17-stage-6"
        },
        "method": {
          "example": "小北想找藏起来的玩偶。AI 建议他跑着找，可是屋里刚拖过地。",
          "action": "他说：“还玩找玩偶，地有点滑，换个坐着也能玩的办法。”",
          "effect": "AI 建议一个人藏在手心，另一个人猜在哪只手里。他坐着也能玩了。",
          "takeaway": "先说还要做什么，再补上刚发现的条件。",
          "voicePath": "assets/ai/learning-checks/ai-17-method-v2.mp3"
        },
        "guide": {
          "method": "要改玩法，告诉 AI 还想玩什么、现在有什么需要。",
          "tryIt": "照新玩法试一轮，留心刚才加上的那个条件。",
          "check": "这个办法既能玩起来，又能照顾你说的需要吗？",
          "voicePath": "assets/ai/learning-checks/ai-17-guide-use-v3.mp3"
        },
        "goalVoicePath": "assets/ai/learning-checks/ai-17-goal-needs-v4.mp3",
        "extraApplications": [
          {
            "id": "application-use-b-v4",
            "type": "revise",
            "title": "给坐着的伙伴递球",
            "stimulus": "AI 想了个传球游戏：“跑到伙伴身旁递球。”今天有个伙伴要坐着玩，大家还想让球依次传到每个人手里。",
            "prompt": "给 AI 捎一句话，让它帮你把游戏改到大家能玩。",
            "criteria": [
              "保留轮流传球、让球接着传下去这个目的。可以在语境里说“还这样传”“换个传法”。",
              "清楚照顾坐着参加的需求，允许提出要求或直接给出坐着传、滚过去等可行改法；不必要求每个人使用同一种姿势。"
            ],
            "followUps": [
              "原来的游戏里，什么还想留着？",
              "要坐着的伙伴怎样也能接到球、把球传下去？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-17-use-b-v4.mp3"
          },
          {
            "id": "application-use-c-v4",
            "type": "revise",
            "title": "给小舞台补雨声",
            "stimulus": "正在演下小雨。AI 建议往水盆里洒水，可是纸做的舞台道具碰水会坏。",
            "prompt": "你会怎样改这条主意，让观众听到下雨，纸道具还能接着用？",
            "criteria": [
              "保留下雨声或观众听雨这个目标；以“沙沙沙”等声音演示也可。",
              "加入保持纸道具干燥这一条件，或提出满足条件的可行办法，如嘴学、干手指轻敲桌面、把有水的环节放到远离纸道具的位置。无需特定材料。"
            ],
            "followUps": [
              "这场戏里，观众要听到什么？",
              "用你的办法试，怎么让纸道具保持干燥？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-17-use-c-v4.mp3"
          }
        ]
      },
      "curriculumId": "glacier-ai-foundations-v2",
      "subject": "ai",
      "worldId": "glacier",
      "parkIds": [
        "preschool"
      ],
      "order": 5,
      "title": "把新需求告诉 AI",
      "subtitle": "告诉 AI 还想玩什么、要照顾谁，再试试改过的玩法。",
      "goal": "能说清原来的活动和一个新需求，并通过试玩检查新办法有没有满足需求。",
      "description": "能说清原来的活动和一个新需求，并通过试玩检查新办法有没有满足需求。",
      "categoryId": "ai-collaborate",
      "category": "表达与协作",
      "topic": "表达与协作",
      "duration": "15–20分钟",
      "contentVersion": 5,
      "coverArt": "assets/ai/covers/ai-11.webp",
      "keywords": [
        "AI",
        "人工智能",
        "冰川",
        "表达与协作",
        "把新需求告诉 AI"
      ],
      "voiceIntro": "这一课，把新需求告诉人工智能。你想玩的游戏可以留下，玩法可以一起改。",
      "teaching": [
        {
          "title": "先说想玩什么",
          "text": "小北想玩积木，可以请人工智能想一个积木游戏。你想玩什么？把它告诉你的小帮手。",
          "visual": "cooperate",
          "voiceKey": "ai-17:teach-goal-v4"
        },
        {
          "title": "再说新玩法要满足什么需求",
          "text": "妹妹睡着了，小北还想玩积木。这时他可以说：“我还想搭积木，请想个小声玩的办法。”听听新办法，试的时候会吵醒妹妹吗？",
          "visual": "cooperate",
          "voiceKey": "ai-17:teach-needs-v4"
        }
      ],
      "teachingSkippable": true,
      "stages": [
        {
          "type": "plan",
          "title": "挑一个你想玩的活动",
          "instruction": "你想玩什么？点一张活动卡，下一步就请 AI 想个玩法。也可以自己提一个活动。",
          "scene": "cooperate",
          "choices": [
            {
              "id": "draw",
              "label": "画画小活动",
              "image": "assets/ai/materials-friend-a.webp",
              "requestText": "画画小活动"
            },
            {
              "id": "blocks",
              "label": "积木小活动",
              "image": "assets/ai/materials-friend-b.webp",
              "requestText": "积木小活动"
            },
            {
              "id": "paper",
              "label": "纸卡小活动",
              "image": "assets/ai/paper.webp",
              "requestText": "纸卡小活动"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-17-stage-1",
          "voiceInstruction": "你想玩什么？点一张活动卡，下一步就请 AI 想个玩法。也可以自己提一个活动。",
          "voiceKey": "ai-17-stage-1:choose-or-say",
          "customPrompt": "我想玩别的活动",
          "selectionHelp": "",
          "reflectionPrompt": "你想玩什么活动？",
          "planEntry": "card-or-words"
        },
        {
          "type": "live",
          "title": "听听 AI 建议怎么玩",
          "instruction": "这次目的已经说清楚，先听听工具会怎样建议。",
          "scene": "cooperate",
          "prompt": "给两个伙伴想一个容易试玩的桌边游戏，两句以内。沿用孩子选定或自己提出的活动和材料。如果还缺一种材料才能开始，先问孩子手边有什么。",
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
          "title": "说说新玩法要满足的需求",
          "contextPlanIds": [
            "ai-17-stage-1"
          ],
          "selectionHelp": "",
          "instruction": "刚才的玩法还要照顾哪条需求？选一张卡，或说一个你想让 AI 改的地方。",
          "scene": "roles",
          "choices": [
            {
              "id": "quiet",
              "label": "声音轻一点",
              "image": "assets/preschool/props/book.webp",
              "requestText": "声音轻一点"
            },
            {
              "id": "turns",
              "label": "两个人轮流玩",
              "image": "assets/ai/materials-friend-c.webp",
              "requestText": "两个人轮流玩"
            },
            {
              "id": "paper-only",
              "label": "只用纸和铅笔",
              "image": "assets/ai/paper.webp",
              "requestText": "只用纸和铅笔"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-17-stage-3",
          "voiceInstruction": "刚才的玩法还要照顾哪条需求？选一张卡，或说一个你想让 AI 改的地方。",
          "voiceKey": "ai-17-stage-3:choose-or-say",
          "customPrompt": "我有自己的需求",
          "reflectionPrompt": "你想请 AI 照顾哪条需求，或保留哪一点？",
          "planEntry": "card-or-words"
        },
        {
          "type": "live",
          "title": "请 AI 按新需求改玩法",
          "instruction": "保留原来的活动目的，再把新需要一起交给工具。",
          "scene": "cooperate",
          "prompt": "沿用本轮真实前文和孩子自己提出的原目的，按孩子本次选定或说出的需求调整建议；原建议若已符合，就说明可以保留。若新条件与原目的不能同时满足，明确指出两条的冲突，只问孩子想保留或改哪条，不默默换活动或增加材料。给两句以内的具体做法或简短澄清问题，不评价孩子高低。",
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
          "title": "哪个玩法照顾到了你的需求",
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
          "title": "试玩新办法，检查这条需求",
          "instruction": "照选好的玩法做第一步，再看看你提的需求有没有被照顾到。选这次真实发生的结果。",
          "scene": "workshop",
          "homeActivity": "用真实纸笔或积木试活动，家长记录孩子是否能指向自己加的条件。",
          "localOnly": true,
          "suggestedMinutes": 2,
          "id": "ai-17-stage-6",
          "voiceInstruction": "照选好的玩法做第一步，再看看你提的需求有没有被照顾到。选这次真实发生的结果。",
          "voiceKey": "ai-17-stage-6:trial-v4",
          "trial": {
            "sources": [
              {
                "id": "ai-17-stage-1",
                "label": "我想玩的活动"
              },
              {
                "id": "ai-17-stage-3",
                "label": "我补充的需求"
              },
              {
                "id": "ai-17-stage-2",
                "label": "AI 最初的玩法"
              },
              {
                "id": "ai-17-stage-4",
                "label": "AI 调整后的玩法"
              },
              {
                "id": "ai-17-stage-5",
                "label": "我的决定"
              }
            ],
            "options": [
              {
                "id": "a",
                "label": "做得到，也照顾到了需求",
                "feedback": "保留刚才有效的那一步，把它教给新来的伙伴。"
              },
              {
                "id": "b",
                "label": "试过了，这条需求还没满足",
                "feedback": "指一指卡住的那个动作，只把这个动作换一个，再试一次。"
              },
              {
                "id": "c",
                "label": "现在没有材料，还没试",
                "feedback": "先找出要用的材料，指给家人看之后准备试的第一步。这次会记作待试玩。"
              }
            ],
            "planSelection": {
              "decision": "ai-17-stage-5",
              "original": "ai-17-stage-2",
              "revised": "ai-17-stage-4",
              "keepOriginal": "keep"
            }
          }
        }
      ],
      "maxCalls": 3,
      "assessmentMode": "exploration",
      "trainingMode": "none",
      "actualTraining": false,
      "mission": "给桌边小游戏提一个新需求，再试一试改过的玩法。",
      "artifact": "一个照顾到我的需要、亲手试过的活动方案。",
      "childOutcomes": [
        "用自己的话说出活动目的和一条实际需要，允许分开表达",
        "指出新回应有没有照顾自己的需要，并检查原目的是否保留",
        "试玩后表达采用、调整或保留的理由，成人提供内容时记录共同完成"
      ],
      "voiceIntroKey": "ai-17:intro-needs-v4"
    },
    {
      "id": "ai-18",
      "learningCheck": {
        "application": {
          "id": "application-use-v3",
          "type": "revise",
          "title": "接着改午餐广播",
          "stimulus": "AI 写了“洗好手，来排队”。老师补充，今天还要先拿勺子，再去排队。",
          "prompt": "你会留什么改稿口信，让 AI 把原来的广播改到大家能照着做？",
          "criteria": [
            "能在原有流程上加入拿勺子，并使拿勺子在排队前。说“在排队前插一句拿勺子”也明确保留原稿的其他部分。",
            "保留洗手与排队，不要求逐字重复原句。接受直接说出新的广播或给出含义明确的修改指令；不要求指定额外称呼或连接词。"
          ],
          "followUps": [
            "勺子要在哪个动作之前拿？",
            "听一遍你改过的广播，洗手和排队都还在吗？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-18-application-use-v3.mp3"
        },
        "goal": "我能告诉 AI 刚才哪一部分要留着、哪一部分想接着改。",
        "questions": [
          {
            "id": "show-order",
            "prompt": "节目单原来写“先唱歌，再猜谜”。唱歌还是第一个，猜谜要换成讲笑话。给 AI 哪句改稿留言能让它接着改对？",
            "choices": [
              {
                "id": "swap-last",
                "label": "第一项唱歌照旧，第二项换成讲笑话。"
              },
              {
                "id": "append",
                "label": "后面再加一项讲笑话。",
                "retryHint": "照这句改，猜谜还在节目单上。你想换掉的是哪一项？"
              },
              {
                "id": "swap-first",
                "label": "把第一个节目换成讲笑话。",
                "retryHint": "这样改会换掉唱歌。节目单上哪一项还要留在原处？"
              }
            ],
            "answer": "swap-last",
            "explanation": "照这句话改完，节目就成了“先唱歌，再讲笑话”。两项的顺序也对了。",
            "retryHint": "把每条留言在旧节目单上试一遍，看改完剩下哪两个节目。",
            "voicePath": "assets/ai/learning-checks/ai-18-show-order.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-18-stage-2",
            "ai-18-stage-4"
          ],
          "mode": "practice-product",
          "title": "给展览卡写一句开场介绍",
          "prompt": "有位伙伴听得见你，却看不到展览卡。用卡上的标题和介绍给他讲讲，你展出的是什么、有什么值得看。",
          "transfer": "再试试替班里的节目单和广播改稿，把已经写对的部分留好。",
          "voicePath": "assets/ai/learning-checks/ai-18-bridge-use-v3.mp3",
          "witness": "我听了介绍，知道作品是什么，也知道有哪一点值得看。",
          "completedInStage": "ai-18-stage-6"
        },
        "method": {
          "example": "AI 写了一句：“小鸭坐船去看花。”雪芽喜欢小船，想把花换成朋友。",
          "action": "她接着说：“船留着，把去看花改成去找朋友。”",
          "effect": "读一读新句子“小鸭坐船去找朋友”。小船还在，目的地变了。",
          "takeaway": "改一处时，告诉 AI 哪一处保留，哪一处改变。",
          "voicePath": "assets/ai/learning-checks/ai-18-method-v2.mp3"
        },
        "guide": {
          "method": "接着改作品时，指给 AI 看刚才哪一处还要用，再说这次想添什么。",
          "tryIt": "把展览标题和新介绍读在一起，听听它们讲的是不是同一件东西。",
          "check": "你要留下的内容还在吗？新添的一句和它接得上吗？",
          "voicePath": "assets/ai/learning-checks/ai-18-guide-use-v3.mp3"
        },
        "extraApplications": [
          {
            "id": "application-use-b-v4",
            "type": "revise",
            "title": "把一天的菜谱换一道",
            "stimulus": "AI 念的午饭菜单是“米饭、番茄、青菜”。今天番茄吃完了，厨房改做南瓜。",
            "prompt": "接着这份菜单，告诉 AI 该改哪儿，或者直接给等饭的人报一遍菜。",
            "criteria": [
              "把不可用的番茄换成南瓜；“只把番茄换南瓜”是可用的修改指令。",
              "原来的米饭、青菜保留，“只换……”已蕴含保留其他项目。接受新菜单次序不同、口语名称不同。"
            ],
            "followUps": [
              "今天拿什么补上空出来的那道菜？",
              "原菜单里，还有哪些菜照常端上来？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-18-use-b-v4.mp3"
          },
          {
            "id": "application-use-c-v4",
            "type": "revise",
            "title": "把声音放回故事里",
            "stimulus": "AI 写了“小船出发了。小船靠岸了。”你想在船开动以后、靠岸以前添上一阵风声，开头和结尾都留着。",
            "prompt": "像小导演一样发一次改稿指令，或把新故事直接讲一遍。",
            "criteria": [
              "增加一段风声、吹风或拟声词，放在小船出发和靠岸之间。",
              "保留出发与靠岸的框架。指明插入位置而不重复原句，或讲出完整新稿都可；不要求固定的风声。"
            ],
            "followUps": [
              "风在什么时候出现？",
              "加了风声以后，故事还从哪里开始、到哪里结束？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-18-use-c-v4.mp3"
          }
        ]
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
      "contentVersion": 5,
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
          "instruction": "你要展出什么？选一件展品，或说说你自己做的东西。",
          "scene": "workshop",
          "choices": [
            {
              "id": "hat",
              "label": "红帽子展览",
              "image": "assets/preschool/bay-actions/red-hat.webp",
              "requestText": "红帽子展览"
            },
            {
              "id": "house",
              "label": "冰屋展览",
              "image": "assets/ai/ice-house.webp",
              "requestText": "冰屋展览"
            },
            {
              "id": "cup",
              "label": "小杯子展览",
              "image": "assets/preschool/props/cup.webp",
              "requestText": "小杯子展览"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-18-stage-1",
          "voiceInstruction": "你要展出什么？选一件展品，或说说你自己做的东西。",
          "voiceKey": "ai-18-stage-1:choose-or-say",
          "customPrompt": "我想介绍别的展品",
          "selectionHelp": "",
          "reflectionPrompt": "你的展品是什么？",
          "planEntry": "card-or-words"
        },
        {
          "type": "live",
          "title": "先请它想一个标题",
          "instruction": "可以画出小物，再核对自己的说明，请工具想一个标题。",
          "scene": "workshop",
          "prompt": "为孩子选定或亲自介绍的展品想一个不超过八个汉字的展览标题。以选定的展品或孩子自己的介绍，以及本次明确附上的草图为依据，不编造真实来源；意图已清楚就给标题，仍不清楚则只问一个简短问题。如果本次附有孩子确认的黑白草图，只把实际线条当观察材料，不从黑白图猜真实颜色；颜色只用孩子明确说明的信息。图中意图以孩子自己的解释为准，看不清或信息不足时只问一个简短开放问题，不强迫先猜，也不为了练习制造误解。不按画得像不像、是否识别成功给孩子评分，不声称生成了图片。",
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
          "requestHelp": "前面选的卡或自己说的话会带上，可以再补一句；画不画由你决定。只发送本步预览并确认的草图。",
          "requestPlaceholder": "还有要补充给工具的话吗？（选填）"
        },
        {
          "type": "plan",
          "title": "介绍要突出什么",
          "contextPlanIds": [
            "ai-18-stage-1"
          ],
          "selectionHelp": "回想 AI 刚起的标题，这次你还想让听展览的人知道什么？",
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
          "reflectionPrompt": "回想 AI 刚起的标题，这次你还想让听展览的人知道什么？",
          "planEntry": "own-words"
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
          "title": "请听众认出我的展品",
          "instruction": "读出展览标题，接着读介绍。请没看见展品的人说说，他听出你展的是什么了吗？",
          "scene": "workshop",
          "homeActivity": "完成一张纸面或口头展览卡，指出哪里用了刚才的前文，哪里是自己的决定。",
          "localOnly": true,
          "suggestedMinutes": 2,
          "id": "ai-18-stage-6",
          "voiceInstruction": "读出展览标题，接着读介绍。请没看见展品的人说说，他听出你展的是什么了吗？",
          "voiceKey": "ai-18-stage-6:trial-v4",
          "trial": {
            "sources": [
              {
                "id": "ai-18-stage-1",
                "label": "展品"
              },
              {
                "id": "ai-18-stage-3",
                "label": "我希望突出"
              },
              {
                "id": "ai-18-stage-2",
                "label": "AI 提的标题"
              },
              {
                "id": "ai-18-stage-4",
                "label": "AI 接着写的介绍"
              },
              {
                "id": "ai-18-stage-5",
                "label": "我的取舍"
              }
            ],
            "options": [
              {
                "id": "a",
                "label": "从标题和介绍就认出来了",
                "feedback": "把这两句留在同一张展览卡上。"
              },
              {
                "id": "b",
                "label": "听众猜成了另一样东西",
                "feedback": "指一指展品最有特点的地方，把它补进介绍。"
              },
              {
                "id": "c",
                "label": "我自己读给展品听",
                "feedback": "读到介绍时摸一摸，或指一指它提到的那个地方。"
              }
            ]
          }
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
          "id": "application-use-v3",
          "type": "ask",
          "title": "给拼图帮手留一句话",
          "stimulus": "朋友想把一块拼图接在小船旁边，两块都是蓝色，试了第一块却卡不进。",
          "materials": [
            {
              "label": "朋友的愿望",
              "text": "我还想自己拼，请你帮我问 AI。"
            }
          ],
          "prompt": "替朋友捎一句能直接问 AI 的话，让他听完能自己再试一块。",
          "criteria": [
            "问话让人知道卡在哪两种选择或哪个动作；“这两块颜色一样，还能看哪儿？”已交代了卡点。",
            "请求一个可以自己试的小线索，如看哪里、怎样比较或转一转检查。接受打手势后由家人记录、直接说给朋友听等说法。只求拿到完整位置或答案还没把选择留给朋友。"
          ],
          "followUps": [
            "朋友已经试过什么，哪儿卡住了？",
            "你希望 AI 提醒他观察什么，让下一块仍由他自己选？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-19-application-use-v3.mp3"
        },
        "goal": "我能告诉 AI 卡在哪里，问它先检查什么，再用自己的手试一试。",
        "questions": [
          {
            "id": "keep-the-last-move",
            "prompt": "你想自己画一只左右一样高的风筝。AI 开始逐笔教你画。下一句怎么说，能让你自己找出哪里画歪了？",
            "choices": [
              {
                "id": "finish",
                "label": "先把整张画画完，让我照着描。",
                "retryHint": "照着成品描可以画出一只风筝。手里只有自己画的半成品时，你还能怎样发现两边一高一低？"
              },
              {
                "id": "compare",
                "label": "先告诉我可以把左右哪两个地方放在一起比。"
              },
              {
                "id": "another",
                "label": "给我看三只不同颜色的风筝。",
                "retryHint": "三种颜色能帮你挑配色。要看哪里画歪了，你需要让 AI 提醒你看风筝的什么地方？"
              }
            ],
            "answer": "compare",
            "explanation": "知道该比哪两个地方，你还得亲眼比较，决定把哪一笔挪一挪。",
            "retryHint": "拿到这份帮助后，哪一种还会留给你一个能自己做的动作？",
            "voicePath": "assets/ai/learning-checks/ai-19-keep-the-last-move.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-19-stage-3",
            "ai-19-stage-6"
          ],
          "prompt": "把你的故事讲一遍；碰到刚才卡住的两张图，试着对调，选你讲得通的摆法。",
          "transfer": "再看 AI 给的提示，留下帮你做决定的那一点；如果它把顺序全说了，你想让它下次只提醒什么？",
          "mode": "practice-product",
          "title": "给故事图换个讲法",
          "voicePath": "assets/ai/learning-checks/ai-19-bridge-use-v3.mp3",
          "witness": "孩子亲手对调了两张图，能把自己选的那个顺序讲通。",
          "completedInStage": "ai-19-stage-6"
        },
        "method": {
          "example": "雪芽找不到拼图边上的一块，同样的蓝色她已经试过好几块了。",
          "action": "她问：“这些都是蓝色的。我还可以看看哪里？提醒我看一处，我自己找。”",
          "effect": "AI 提醒她找平直的边。她把两块翻到正面，亲手试哪一块能接上。",
          "takeaway": "说出卡在哪里，请 AI 指一处可以检查的地方，再自己动手试。",
          "voicePath": "assets/ai/learning-checks/ai-19-method-v2.mp3"
        },
        "goalVoicePath": "assets/ai/learning-checks/ai-19-goal-method-v2.mp3",
        "guide": {
          "method": "自己先摆一遍，卡住时请 AI 指一个值得看的地方。",
          "tryIt": "拿不定两张图的先后，就把它们并排，找找前一张发生的事在后一张留下了什么。",
          "check": "听完提醒自己换一换、讲一遍，看看哪种顺序讲得通。",
          "voicePath": "assets/ai/learning-checks/ai-19-guide-use-v3.mp3"
        },
        "extraApplications": [
          {
            "id": "application-use-b-v4",
            "type": "ask",
            "title": "折出来的耳朵没对齐",
            "stimulus": "你折了纸兔，两只耳朵一高一低。你想自己重折，AI 可以提醒你检查一次。",
            "prompt": "你只请 AI 给哪一点提示？把卡住的地方也说给它听。",
            "criteria": [
              "指出耳朵不齐、长短不同、一边高等实际卡点，不要求知道原因。",
              "索取一个能自己动手检查的线索，如问要对哪条边、先看哪个角，或请 AI 只提醒要检查哪里。“耳朵歪了，我先看哪儿？”即足够。"
            ],
            "followUps": [
              "你已经折出的两只耳朵看起来怎样？",
              "听完哪一点提醒，你就能自己拿纸再对一对？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-19-use-b-v4.mp3"
          },
          {
            "id": "application-use-c-v4",
            "type": "ask",
            "title": "给我找规律的一点提示",
            "stimulus": "珠子排成红、黄、黄，红、黄、黄。你想自己接着串。AI 正准备直接告诉你下一颗的颜色。",
            "prompt": "拦住它，换一句问法，借一个能帮你观察、又能自己决定下一颗的提示。",
            "criteria": [
              "问题围绕珠子的重复、分组、颜色顺序或具体卡住处；代词结合题干即可。",
              "请求提示观察或比较哪里，保留由自己决定下一颗。只问“下一颗什么颜色”或直接报颜色尚未展示求少量提示的方法。"
            ],
            "followUps": [
              "你是在找这串珠子的什么线索？",
              "不直接报颜色的话，你想让 AI 提醒你怎么看？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-19-use-c-v4.mp3"
          }
        ]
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
      "contentVersion": 4,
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
          "selectionHelp": "你排故事时卡在哪两张图之间？你想向 AI 借一点什么提示？",
          "customPrompt": "我想怎么向 AI 求助",
          "reflectionPrompt": "你排故事时卡在哪两张图之间？你想向 AI 借一点什么提示？",
          "planEntry": "own-words"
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
          "title": "试讲两张图的先后",
          "instruction": "拿不准的两张图可以换一换顺序。把故事讲出来，选一个你真的能接着讲下去的摆法。",
          "scene": "story",
          "homeActivity": "请在图上指着刚才拿不准的两处，把自己的故事再讲一遍。家长可以记下孩子看了哪个线索、移动了哪张卡，或为什么保留旧顺序。若工具说出了顺序，就换一个自己的帽子结尾来讲。",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-19-stage-6",
          "revisitSequenceStageId": "ai-19-stage-1",
          "voiceInstruction": "拿不准的两张图可以换一换顺序。把故事讲出来，选一个你真的能接着讲下去的摆法。",
          "voiceKey": "ai-19-stage-6:trial-v4",
          "trial": {
            "sources": [],
            "options": [
              {
                "id": "a",
                "label": "起初排的顺序讲得通",
                "feedback": "留下原来的顺序，指给家人看哪两张图接得上。"
              },
              {
                "id": "b",
                "label": "换了位置，故事才接得上",
                "feedback": "把换过的顺序留在画面上，再讲一遍这一段。"
              },
              {
                "id": "c",
                "label": "两个顺序都讲得通",
                "feedback": "选你最想讲的一版，说清两张之间发生了什么。"
              }
            ]
          }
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
          "id": "application-use-v3",
          "type": "verify",
          "title": "帮广播站改一句失物招领",
          "stimulus": "午间广播快开始了，请帮值日生把 AI 拟的这条广播改到可以播。",
          "materials": [
            {
              "label": "值日生的记录",
              "text": "捡到一个蓝水壶，已经放在图书角。壶上没写名字。"
            },
            {
              "label": "AI 的广播稿",
              "text": "小雨，你的蓝水壶在操场，快来拿！"
            }
          ],
          "prompt": "你会让 AI 怎么改？也可以直接播出你改好的那一句。听广播的人要能找对地方。",
          "criteria": [
            "根据记录把认领人引到图书角，不保留操场这个错误地点。直接说成品、逐项修改指令均可；可使用“放书的角落”等准确表达。",
            "留下足以让失主辨认的水壶信息，不把没有依据的名字当成主人。孩子只需把广播改对，无需背诵记录或解释原理。"
          ],
          "followUps": [
            "听完你改的广播，丢水壶的人该去哪儿？",
            "值日生知道这是什么，却还没查到谁丢了。你准备怎样喊失主？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-20-application-use-v3.mp3"
        },
        "goal": "我能指出看得见的线索，也能说出哪件事还看不出来。",
        "questions": [
          {
            "id": "repair-the-pickup-note",
            "prompt": "老师刚把彩笔从走廊移到了美术桌。AI 写的领笔条还写着“去走廊拿彩笔”。午休前要把领笔条贴出去，先怎么做？",
            "choices": [
              {
                "id": "both",
                "label": "把走廊和美术桌都写上，让同学分头找。",
                "retryHint": "两组同学各跑一处，其中一组会白跑。老师最后一次把彩笔放在了哪里？"
              },
              {
                "id": "test",
                "label": "按老师刚说的位置改成美术桌，再读一遍领笔条。"
              },
              {
                "id": "design",
                "label": "先把“去走廊”几个字描粗，远远就能看到。",
                "retryHint": "字变醒目了，大家还是会走到同一个地方。把字条上的地点和老师刚说的地点对一对。"
              }
            ],
            "answer": "test",
            "explanation": "同学要靠这张条子找到彩笔。拿老师刚说的位置核对，改对一个地点就能帮到人。",
            "retryHint": "照这张条子走，同学会在哪里找到彩笔？",
            "voicePath": "assets/ai/learning-checks/ai-20-repair-the-pickup-note.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-20-stage-4",
            "ai-20-stage-5"
          ],
          "prompt": "请家人读一遍 AI 刚才对纸盒的描述。选一句给没看到图的伙伴听，对着图把有把握的留下，没把握的改掉。",
          "transfer": "如果 AI 本来就说得准，指出图上让你放心留下这句的地方；再用这个办法替别人核对一条广播。",
          "mode": "practice-product",
          "title": "给没看到图的伙伴留一句话",
          "voicePath": "assets/ai/learning-checks/ai-20-bridge-use-v3.mp3",
          "witness": "孩子对着原图检查了一句话，能指出保留它的依据，或改掉图上看不出的猜测。",
          "completedInStage": "ai-20-stage-6"
        },
        "method": {
          "scene": "closed-box",
          "example": "看这个纸盒。AI 说：“盒子里有一颗球。”",
          "action": "小北指着盒盖说：“我看见盖子盖着。里面有没有球，我还看不见。”",
          "effect": "如果这个盒子就在手边，可以打开看一眼，再回答。",
          "takeaway": "先指一指你看见了什么。图里看不见的，可以说“我还不知道”。",
          "voicePath": "assets/ai/learning-checks/ai-20-method-box.mp3"
        },
        "guide": {
          "method": "选出 AI 说的一句话，回到图或原来的消息里，找找能证明它的地方。",
          "tryIt": "把能找到依据的部分留下，拿不准的先留空，或去问知道的人。",
          "check": "把改好的话读给别人听，看看别人会不会因为一个猜测跑错地方。",
          "voicePath": "assets/ai/learning-checks/ai-20-guide-use-v3.mp3"
        },
        "extraApplications": [
          {
            "id": "application-use-b-v4",
            "type": "verify",
            "title": "替豆芽照片写说明",
            "stimulus": "AI 看到种植记录，写下“每一粒豆子都已经发芽！”小伙伴想把这句贴在照片旁。",
            "materials": [
              {
                "label": "今天的观察",
                "text": "杯里有两粒豆。一粒露出绿芽，另一粒到现在还看不见芽。"
              }
            ],
            "prompt": "请你对照今天的记录，写一句能贴在照片旁的说明。",
            "criteria": [
              "准确写出或指向一粒已见绿芽。可说“这粒冒了芽”，无需指定左右位置。",
              "对另一粒只陈述今天还没看见芽，或限定证据范围，例如“今天只看见一粒冒芽”。不把尚未看见说成以后也发不了芽。"
            ],
            "followUps": [
              "今天哪一粒的芽已经能看见？",
              "看不到那粒的芽，你能把话说到哪一步？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-20-use-b-v4.mp3"
          },
          {
            "id": "application-use-c-v4",
            "type": "verify",
            "title": "给家人更正开门时间",
            "stimulus": "家人要去看小画展。昨天的海报写着早上九点开门。AI 照旧海报写了“今天九点就能进”。",
            "materials": [
              {
                "label": "今天门上的通知",
                "text": "今天开门时间改为上午十点。"
              }
            ],
            "prompt": "给家人留一句话：今天什么时候去才对？用什么确认这个时间？",
            "criteria": [
              "传达今天十点开门或请家人按十点出发安排，不沿用昨天的九点当作今天开门时间。",
              "说出今天门上的新通知、今天的改时通知等依据。能指出新消息的时间和来源即可，不要求复述两张通知。"
            ],
            "followUps": [
              "今天门上贴的时间是几点？",
              "家人问你怎么知道，你会指给他看哪条消息？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-20-use-c-v4.mp3"
          }
        ]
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
      "contentVersion": 4,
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
          "imageAlt": "一只棕色的纸盒，盒盖合着。",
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
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": true,
          "suggestedMinutes": 2,
          "id": "ai-20-stage-1",
          "planEntry": "card-or-words"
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
          "title": "替没看见原图的人核对一句话",
          "instruction": "对着原图读一遍 AI 对盒子的描述。说出你愿意转告别人的一句话，看看它的每一部分有没有依据。",
          "scene": "roles",
          "homeActivity": "回到纸质绘本或眼前物品，做一次不上传照片的观察核对。",
          "localOnly": true,
          "suggestedMinutes": 2,
          "id": "ai-20-stage-6",
          "voiceInstruction": "对着原图读一遍 AI 对盒子的描述。说出你愿意转告别人的一句话，看看它的每一部分有没有依据。",
          "voiceKey": "ai-20-stage-6:trial-v4",
          "trial": {
            "sources": [
              {
                "id": "ai-20-stage-4",
                "label": "AI 对这张图的描述"
              }
            ],
            "options": [
              {
                "id": "a",
                "label": "这句话在图里有依据，我保留",
                "feedback": "指一指原图中支持这句话的地方。"
              },
              {
                "id": "b",
                "label": "有一部分看不出来，我改了",
                "feedback": "读一遍改好的那句，把猜测和已经看见的分开。"
              },
              {
                "id": "c",
                "label": "这件事还要另找证据",
                "feedback": "告诉听的人，要再看哪里或问谁才能知道。"
              }
            ],
            "scene": "closed-box"
          }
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
          "id": "application-use-v3",
          "type": "verify",
          "title": "替新书签挑个做法",
          "stimulus": "朋友想做一张能留住页码的纸书签。你来给他写一句试用建议。",
          "materials": [
            {
              "label": "第一次试",
              "text": "把一条纸平放在第 8 页，合书提起来，纸条滑到桌上。"
            },
            {
              "label": "第二次试",
              "text": "还是这本书和这条纸，把纸条一头折在第 8 页上沿。合书提起来，翻开时纸条还在第 8 页。"
            }
          ],
          "prompt": "告诉朋友哪种做法值得留，以及他拿到另一册书时，怎么试一下就知道它管不管用。",
          "criteria": [
            "从试用结果推荐折在页边的方法或提出可检验的有依据替代办法，能听出目的是保住页码。",
            "给出朋友能实际做的小测试，含动作和可观察结果，两者可用很短的合并表达，如“夹在第八页，提一提还找不找得到”。接受换一本书、翻动等合理试法，不要求已亲自试过。"
          ],
          "followUps": [
            "两次提起书，哪一次还找得到那一页？",
            "朋友拿新书试时，要做哪个动作，再看什么？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-21-application-use-v3.mp3"
        },
        "goal": "我能亲手试 AI 的办法，用试出来的结果决定怎么改。",
        "questions": [
          {
            "id": "repeat-the-same-test",
            "prompt": "AI 提议把纸桥折一道来承重。小北想知道这道折痕有没有帮忙，怎样试最容易看出来？",
            "choices": [
              {
                "id": "same",
                "label": "用同一张纸、同样远的两本书，折前折后都放同一块积木。"
              },
              {
                "id": "load",
                "label": "折前放一块积木，折后换成一根羽毛。",
                "retryHint": "羽毛本来就轻。两次都放同一块积木，才能看清折痕有没有帮上忙。"
              },
              {
                "id": "width",
                "label": "折好后把两本书也挪近，看看这回桥塌不塌。",
                "retryHint": "书挪近了，桥也更容易托住东西。想知道折痕的作用，两次要把什么留在原处？"
              }
            ],
            "answer": "same",
            "explanation": "重量和桥有多长都一样，只改变折痕，才容易看出折这一下有没有用。",
            "retryHint": "除了折痕，哪一次还换了会让桥更容易撑住的东西？",
            "voicePath": "assets/ai/learning-checks/ai-21-repeat-the-same-test.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-21-stage-3",
            "ai-21-stage-4"
          ],
          "prompt": "把你刚才让纸卡站起来的结果给家人看。你愿意把这个摆法教给别人，还是先动一处再试？",
          "transfer": "说说纸卡站住了多久，或在哪一步倒了；让这次试出来的结果帮你决定。",
          "mode": "practice-product",
          "title": "再试一次你的办法",
          "voicePath": "assets/ai/learning-checks/ai-21-bridge-use-v3.mp3",
          "witness": "孩子让我看了纸卡站立的结果，再决定教我哪种摆法或接着改哪里。",
          "completedInStage": "ai-21-stage-6"
        },
        "method": {
          "example": "雪芽用积木搭了个小门。AI 说小车能过去，车顶却碰到了横梁。",
          "action": "她把这个结果告诉 AI，接着只把横梁抬高一块，再推同一辆小车。",
          "effect": "这次小车过去了。比较两次，就看得出加高有没有帮忙。",
          "takeaway": "先说亲眼看到的结果，一次改一个地方，再试一遍。",
          "voicePath": "assets/ai/learning-checks/ai-21-method-v2.mp3"
        },
        "guide": {
          "method": "给 AI 的点子定个小考题，拿手边的东西试一次。",
          "tryIt": "记下发生了什么，再只动一个地方，用同一办法试第二次。",
          "check": "两次用同一个标准比，选更管用的；都不行也可以接着改。",
          "voicePath": "assets/ai/learning-checks/ai-21-guide-use-v3.mp3"
        },
        "extraApplications": [
          {
            "id": "application-use-b-v4",
            "type": "verify",
            "title": "试一试哪种铃声听得见",
            "stimulus": "AI 建议把集合铃摇得久一些，坐在房间另一端的伙伴就能听见。你有一个铃和一个愿意帮忙的伙伴。",
            "prompt": "你准备怎么试、看什么结果，才决定下次用哪种摇法？",
            "criteria": [
              "提出实际试法，能比较两种时长或在相同位置检验延长声音。若用交替试、先试平常再试久一些等均可。",
              "有可观察的听到信号，如伙伴举手、说听到、按约定动作回应；不要求真的做过或保证更久一定好。"
            ],
            "followUps": [
              "同一个伙伴站在哪里，你打算怎样摇铃试？",
              "你怎么知道这次他确实听到了？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-21-use-b-v4.mp3"
          },
          {
            "id": "application-use-c-v4",
            "type": "verify",
            "title": "帮纸球选条跑道",
            "stimulus": "你想让纸球滚到画好的终点。AI 选了看起来很漂亮的毛巾跑道。你和伙伴做了两次试跑。",
            "materials": [
              {
                "label": "同一个纸球的记录",
                "text": "从同一条起跑线放手，球在毛巾上滚到一半停了；在硬纸板上滚到了终点。"
              }
            ],
            "prompt": "你会先留下哪条跑道？告诉伙伴一个能再检验这次选择的小试法。",
            "criteria": [
              "按目标和试跑结果选到达终点的硬纸板，或说明要基于相同条件再试才决定；单凭好看或声称毛巾已到终点不可。",
              "说出可复做的动作和检查目标，如让同一个纸球从同一处再滚一次，看到没到终点。无需术语或排除所有变量。"
            ],
            "followUps": [
              "哪一次的纸球真的到了终点？",
              "重跑一次时，你们要从哪儿放球，再看它到了哪儿？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-21-use-c-v4.mp3"
          }
        ]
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
      "contentVersion": 4,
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
          "title": "先试试自己的纸卡",
          "instruction": "拿一张纸卡试着让它自己立住。松开手，记住第一次是什么样，等会儿和新办法比。",
          "scene": "shelter",
          "homeActivity": "在成人陪伴下用纸卡、杯子、木积木尝试；不使用热、尖锐或沉重材料。先保留自己的观察。",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-21-stage-1",
          "voiceInstruction": "拿一张纸卡试着让它自己立住。松开手，记住第一次是什么样，等会儿和新办法比。",
          "voiceKey": "ai-21-stage-1:trial-v4",
          "trial": {
            "sources": [],
            "options": [
              {
                "id": "a",
                "label": "松手后站住了",
                "feedback": "保留这张卡，待会儿用同样的方法松手再试。"
              },
              {
                "id": "b",
                "label": "松手后倒了",
                "feedback": "看一眼它往哪边倒，待会儿再试别的摆法。"
              },
              {
                "id": "c",
                "label": "手边还没有纸卡",
                "feedback": "把这次记作未试，找到纸卡再动手。"
              }
            ]
          }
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
              "requestText": "纸卡和积木"
            },
            {
              "id": "paper-cup",
              "label": "纸卡和杯子",
              "image": "assets/preschool/props/cup.webp",
              "requestText": "纸卡和杯子"
            },
            {
              "id": "paper-only",
              "label": "只有一张纸卡",
              "image": "assets/ai/paper.webp",
              "requestText": "只有一张纸卡"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-21-stage-2",
          "planEntry": "card-or-words"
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
          "title": "看结果，选要留下的摆法",
          "instruction": "看看两次松手后的记录。告诉家人，你要留下哪个摆法，还是要动一个地方再试？",
          "scene": "roles",
          "homeActivity": "不用再次调用也可结束。家长记录孩子是否回到实物结果作决定。",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-21-stage-6",
          "voiceInstruction": "看看两次松手后的记录。告诉家人，你要留下哪个摆法，还是要动一个地方再试？",
          "voiceKey": "ai-21-stage-6:trial-v4",
          "trial": {
            "sources": [
              {
                "id": "ai-21-stage-1",
                "label": "第一次松手"
              },
              {
                "id": "ai-21-stage-2",
                "label": "我的材料"
              },
              {
                "id": "ai-21-stage-4",
                "label": "尝试后的结果"
              },
              {
                "id": "ai-21-stage-5",
                "label": "AI 针对结果的建议"
              }
            ],
            "options": [
              {
                "id": "a",
                "label": "站得住，教别人这样摆",
                "feedback": "把站稳的摆法演给家人看，留住有效的那一步。"
              },
              {
                "id": "b",
                "label": "还会倒，改一处再试",
                "feedback": "只改变纸卡的一个地方，再用同样的方式松手。"
              },
              {
                "id": "c",
                "label": "还缺一次试验，先不下结论",
                "feedback": "备好同样的纸卡和桌面，下次松手后再比较。"
              }
            ]
          }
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
          "id": "application-use-v3",
          "type": "author",
          "title": "给木偶戏补上最后一句",
          "stimulus": "你来当小导演。小兔第一次在台上唱歌，开头紧张得只敢哼一声。你想让观众听出它后来鼓起了勇气。",
          "materials": [
            {
              "label": "AI 的候选结尾",
              "text": "帘子拉上，小兔回家了。"
            }
          ],
          "prompt": "让小兔把戏演完。对小演员说最后该做什么或说什么，让观众自己看出它的勇气。",
          "criteria": [
            "给了小演员一个能演出来的动作或能说出口的台词。改写、补写、整段另写均可。",
            "那个动作或台词能让观众感到小兔在紧张时试了一下、愿意再来或得到支持后迈出一步。轻声唱、邀请同伴、谢幕后愿再上台都合理，不以响亮或成功作为唯一标准。"
          ],
          "followUps": [
            "台上的小演员下一秒可以做什么？",
            "观众从哪一个动作或哪一句话里，能听出小兔愿意试一试？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-22-application-use-v3.mp3"
        },
        "goal": "我能挑出 AI 的故事里想借的一点，把自己喜欢的结尾讲出来。",
        "questions": [
          {
            "id": "keep-the-authors-idea",
            "prompt": "你想给妹妹讲“小鸟学会自己找路”的故事。AI 写了“爸爸把小鸟一路背回家”。哪一步能帮你把想讲的事放回结尾？",
            "choices": [
              {
                "id": "joke",
                "label": "在爸爸背它回家的路上，加一个特别好笑的笑话。",
                "retryHint": "笑话能逗妹妹笑。听完，小鸟有没有机会试一次自己认路？"
              },
              {
                "id": "picture",
                "label": "把爸爸的羽毛写得更漂亮。",
                "retryHint": "羽毛让爸爸的样子更清楚了。你还可以让小鸟亲自做哪件事？"
              },
              {
                "id": "landmark",
                "label": "留下爸爸这个角色，让小鸟认出路边的大树，带爸爸走最后一段。"
              }
            ],
            "answer": "landmark",
            "explanation": "爸爸还在故事里，小鸟自己认路的动作也出现了。你可以借一个角色，最后讲什么由你决定。",
            "retryHint": "妹妹听完哪一种结尾，能说出小鸟自己做了什么？",
            "voicePath": "assets/ai/learning-checks/ai-22-keep-the-authors-idea.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-22-stage-2",
            "ai-22-stage-3"
          ],
          "prompt": "把你本来的结尾和 AI 那一版轮流接到开头讲一讲，挑一版今天讲给家人听。",
          "transfer": "哪一个动作或哪一句话让你选它？你也可以拼出自己的第三版，再讲一遍听听。",
          "mode": "practice-product",
          "title": "给故事定一个结尾",
          "voicePath": "assets/ai/learning-checks/ai-22-bridge-use-v3.mp3",
          "witness": "我听了孩子定下的故事结尾，能听出他自己想留下的事情。",
          "completedInStage": "ai-22-stage-6"
        },
        "method": {
          "example": "小北想讲小猫送信，AI 提了“乘气球飞去”。",
          "action": "小北喜欢气球，但想让小猫自己走。他讲：“小猫牵着气球去送信，信就在气球下面。”",
          "effect": "气球是借来的点子。怎样送信，是小北替小猫选的。",
          "takeaway": "挑出你想借的一个点子，再讲一遍你决定的版本。",
          "voicePath": "assets/ai/learning-checks/ai-22-method-v2.mp3"
        },
        "guide": {
          "method": "自己先想故事要让听众看到什么，再向 AI 借一个不同的结尾。",
          "tryIt": "把两个结尾接到同一个开头读一读，挑喜欢的细节，自己定最后一句。",
          "check": "请人听听开头和结尾，看看结尾有没有把你想留下的那件事讲出来。",
          "voicePath": "assets/ai/learning-checks/ai-22-guide-use-v3.mp3"
        },
        "extraApplications": [
          {
            "id": "application-use-b-v4",
            "type": "author",
            "title": "帮小龙决定怎样开生日灯",
            "stimulus": "小龙想悄悄给朋友庆祝生日。AI 写了“小龙大声喊，所有灯一下子全亮了”。你想保留这个惊喜，却让开始的那一刻安静一点。",
            "prompt": "你当作者，把开灯的那一小段讲给大家听。",
            "criteria": [
              "给出可讲出的故事动作、画面或台词，直接另写开头也可。",
              "保留给朋友惊喜的意图，同时呈现安静的开始，例如轻声、手势、慢慢亮灯或其他情节；结尾是否热闹由孩子决定。"
            ],
            "followUps": [
              "小龙准备怎样把惊喜送给朋友？",
              "听你的这一段，哪一点会让伙伴感到开头很安静？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-22-use-b-v4.mp3"
          },
          {
            "id": "application-use-c-v4",
            "type": "author",
            "title": "替小蜗牛留住一个朋友",
            "stimulus": "故事开头，小蜗牛一直独自赶路。AI 想让它第一个冲到终点。你更想讲它在路上交到朋友。",
            "prompt": "你可以借用冲线的主意，也可以换一个。讲出你要留下的最后一幕。",
            "criteria": [
              "讲出能作为最后一幕的事件、动作或对话。短句或一轮对话均可，不要求沿用竞赛情节。",
              "听得出蜗牛与他人建立了联系，如邀请同行、等朋友、结伴冲线、互相帮忙。无须明说“友谊”或评价 AI 的结尾。"
            ],
            "followUps": [
              "最后一幕，蜗牛遇见谁或者对谁说了什么？",
              "听众从哪一个小动作知道它这趟有了朋友？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-22-use-c-v4.mp3"
          }
        ]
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
      "contentVersion": 4,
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
              "requestText": "小海豹做主角"
            },
            {
              "id": "house",
              "label": "故事发生在冰屋",
              "image": "assets/ai/ice-house.webp",
              "requestText": "故事发生在冰屋"
            },
            {
              "id": "hat",
              "label": "红帽子遇到风",
              "image": "assets/preschool/bay-actions/red-hat.webp",
              "requestText": "红帽子遇到风"
            }
          ],
          "allowCustom": true,
          "maxSelections": 2,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-22-stage-1",
          "planEntry": "card-or-words"
        },
        {
          "type": "reflect",
          "title": "先把我的结尾留下来",
          "instruction": "想一件主角最后做的事。自己画在纸上，或把最后一句说给家人记在这里。等听过 AI 的版本，再拿出来比。",
          "scene": "story",
          "homeActivity": "原始结尾先留在本地；不要求文字完整，也不把它当作给模型评分的材料。",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-22-stage-2",
          "voiceInstruction": "想一件主角最后做的事。自己画在纸上，或把最后一句说给家人记在这里。等听过 AI 的版本，再拿出来比。",
          "voiceKey": "ai-22-stage-2:trial-v4",
          "trial": {
            "sources": [
              {
                "id": "ai-22-stage-1",
                "label": "故事的开头"
              }
            ],
            "options": [
              {
                "id": "a",
                "label": "我画下了最后一幕",
                "feedback": "把纸折起来收好，等会儿听完另一个版本再打开。"
              },
              {
                "id": "b",
                "label": "我把最后一句留下来了",
                "feedback": "把这句话藏在这轮的草稿里，稍后回来比较。"
              }
            ],
            "wordsFor": "b"
          }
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
          "title": "演出我选的故事结尾",
          "instruction": "把你的结尾和 AI 的结尾接到同一个开头。选好一个，讲给家人听，看看他们记住了最后发生的事吗。",
          "scene": "story",
          "homeActivity": "指出至少一处自己的想法和一处采用或没有采用工具建议的选择。",
          "localOnly": true,
          "suggestedMinutes": 3,
          "id": "ai-22-stage-6",
          "voiceInstruction": "把你的结尾和 AI 的结尾接到同一个开头。选好一个，讲给家人听，看看他们记住了最后发生的事吗。",
          "voiceKey": "ai-22-stage-6:trial-v4",
          "trial": {
            "sources": [
              {
                "id": "ai-22-stage-1",
                "label": "故事设定"
              },
              {
                "id": "ai-22-stage-2",
                "label": "我自己留下的结尾"
              },
              {
                "id": "ai-22-stage-3",
                "label": "AI 的第一个结尾"
              },
              {
                "id": "ai-22-stage-5",
                "label": "AI 的另一版结尾"
              },
              {
                "id": "ai-22-stage-4",
                "label": "我的选择"
              }
            ],
            "options": [
              {
                "id": "a",
                "label": "听众说出了我想留的结尾",
                "feedback": "把你决定的最后一句再讲给下一位听众。"
              },
              {
                "id": "b",
                "label": "听众听到了另一件事",
                "feedback": "把最后是谁做了什么讲得更清楚，再试一遍。"
              },
              {
                "id": "c",
                "label": "我换了一个更喜欢的结尾",
                "feedback": "把新结尾接到开头，听听它们还连不连得上。"
              }
            ]
          }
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
          "id": "application-use-v3",
          "type": "revise",
          "title": "让新伙伴也能当队长",
          "stimulus": "传动作游戏里，队长说一个动作，大家一起做。第一次来的伙伴想当队长，他愿意比动作，现在还不愿开口。",
          "materials": [
            {
              "label": "第一轮记录",
              "text": "大家说“队长要喊出来”，新伙伴只好把队长牌递给别人。"
            }
          ],
          "prompt": "改一句开局规则，读给大家听。再用新伙伴当队长演一次：他先怎么做，其他人怎么跟？",
          "criteria": [
            "给出的规则让愿意示范、暂时不愿说话的伙伴可以继续担任队长并发起动作，如比给大家看、举动作卡、点选后由同伴传达。",
            "能看懂一轮怎样开始和跟上；一句完整规则即可同时满足两项，不强制多说。照旧让新伙伴只旁观或强迫开口，尚未解决材料中的障碍。"
          ],
          "followUps": [
            "队长不开口，也可以用什么让大家知道要做哪个动作？",
            "他发出这个信号，伙伴们接着干什么？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-23-application-use-v3.mp3"
        },
        "goal": "我能看出一条规则让谁玩不到，再改一下，让伙伴也有机会。",
        "questions": [
          {
            "id": "listen-for-the-signal",
            "prompt": "你们玩“听到铃声就翻卡”。试一轮后，离得远的伙伴没听见铃响，一直没翻。下一轮先试哪条规则，能看出他有没有收到信号？",
            "choices": [
              {
                "id": "repeat",
                "label": "铃声响过就算开始，请他下一轮再加入。",
                "retryHint": "远处的伙伴还是听不见。你能让他用眼睛也知道什么时候翻卡吗？"
              },
              {
                "id": "signal",
                "label": "铃响时也举起卡片，请大家看到或听到就翻，再看看远处的伙伴有没有一起动。"
              },
              {
                "id": "score",
                "label": "给远处的伙伴先加一分，下一轮仍只响铃。",
                "retryHint": "提前给分后，他怎么知道轮到自己翻卡？试试换一种他能收到的信号。"
              }
            ],
            "answer": "signal",
            "explanation": "举卡和响铃让伙伴有两种方式知道开局。再看一眼他有没有跟上，才能知道这条改动管不管用。",
            "retryHint": "问题出在分数、等待时间，还是有人根本不知道已经开始？",
            "voicePath": "assets/ai/learning-checks/ai-23-listen-for-the-signal.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-23-stage-2",
            "ai-23-stage-4"
          ],
          "prompt": "看看你开头想照顾的需要。用你刚才定的规则再演一轮，让家人看见每个人轮到时能做什么。",
          "transfer": "留下这轮真能让伙伴参与的规则；如果有人等到结束也没轮到，就改他卡住的那一步。",
          "mode": "practice-product",
          "title": "请伙伴试玩一轮",
          "voicePath": "assets/ai/learning-checks/ai-23-bridge-use-v3.mp3",
          "witness": "我照新规则陪孩子玩过一轮，看到了原先遇到困难的伙伴怎样参加。",
          "completedInStage": "ai-23-stage-6"
        },
        "method": {
          "example": "两个人玩指颜色。谁先喊谁来指，小北连指三次，伙伴都没轮到。",
          "action": "他们改成谁拿着蓝卡谁来指，指一次就把卡传过去，然后又玩了一轮。",
          "effect": "两个人都拿到了蓝卡，也都当了一次出题人。",
          "takeaway": "看谁在游戏里遇到了困难，改一条规则，再玩一轮检查。",
          "voicePath": "assets/ai/learning-checks/ai-23-method-v2.mp3"
        },
        "guide": {
          "method": "先看每个人能怎样参加，再请 AI 把玩法写成大家做得到的动作。",
          "tryIt": "只改一条规则，请伙伴按新规则玩一轮，轮到谁就看看谁真的能出手。",
          "check": "如果一轮里还有人只能看，回到卡住那一步再改。",
          "voicePath": "assets/ai/learning-checks/ai-23-guide-use-v3.mp3"
        },
        "extraApplications": [
          {
            "id": "application-use-b-v4",
            "type": "revise",
            "title": "让最远的人也摸到牌",
            "stimulus": "两个人面对面玩配对。原来的规则把所有牌都堆在桌角，坐得远的伙伴每次都够不到。",
            "prompt": "改一句摆牌或取牌规则，再说说轮到远处的伙伴时怎样取牌。",
            "criteria": [
              "给出能让坐得远的伙伴自己作选择、参与取牌的安排，如牌移中间、各分一堆、报选择请人递过来。",
              "描述一轮可以执行的取牌动作。一个完整规则即可同时证明两项；不强求移动桌椅，也不以一直代替伙伴选牌当作达标。"
            ],
            "followUps": [
              "怎样摆牌或递牌，远处的伙伴也能选到自己想要的？",
              "轮到他时，他先怎么选，牌怎么到他手里？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-23-use-b-v4.mp3"
          },
          {
            "id": "application-use-c-v4",
            "type": "revise",
            "title": "把抢答变成两个人的猜声游戏",
            "stimulus": "一个人藏在屏风后敲出声音，两位伙伴猜。AI 写了“谁先喊出答案谁接着猜”。试了一轮，说得慢的伙伴一直没有机会。",
            "prompt": "给下一轮定一句新规则，让两个人各有一次猜声音的机会。可以演给家人，再请家人照原话记。",
            "criteria": [
              "改出保证两个伙伴都能实际参与的方式，如轮流先猜、同时亮答案卡、每人一次再揭晓。允许其他可行规则。",
              "说清一轮里怎样轮到两人或两人怎样同时表达；能照做的一句规则足够。不以降低分数、给安慰奖而仍只有快的人能开口作为有效改变。"
            ],
            "followUps": [
              "用这条规则，说得慢的人在什么时候可以猜？",
              "两个人的一轮怎样开始、怎样才算都猜过？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-23-use-c-v4.mp3"
          }
        ]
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
      "contentVersion": 4,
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
              "requestText": "纸和铅笔"
            },
            {
              "id": "blocks",
              "label": "一盒木积木",
              "image": "assets/ai/materials-friend-b.webp",
              "requestText": "一盒木积木"
            },
            {
              "id": "cards",
              "label": "几张空白图卡",
              "image": "assets/ai/paper.webp",
              "requestText": "几张空白图卡"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-23-stage-1",
          "planEntry": "card-or-words"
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
              "requestText": "每个人都有轮次"
            },
            {
              "id": "quiet",
              "label": "安静地坐着玩",
              "image": "assets/preschool/props/book.webp",
              "requestText": "安静地坐着玩"
            },
            {
              "id": "easy",
              "label": "规则只要两步",
              "image": "assets/ai/foundations/tool.webp",
              "requestText": "规则只要两步"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-23-stage-2",
          "planEntry": "card-or-words"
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
          "title": "看看改过规则以后谁能参加",
          "instruction": "照留下的玩法再演一轮，轮到刚才遇到困难的伙伴时停一下，看看他能怎么做。",
          "scene": "roles",
          "homeActivity": "允许拒绝工具玩法，完成自己设计的游戏；过程记录不等于游戏设计能力评分。",
          "localOnly": true,
          "suggestedMinutes": 4,
          "id": "ai-23-stage-6",
          "voiceInstruction": "照留下的玩法再演一轮，轮到刚才遇到困难的伙伴时停一下，看看他能怎么做。",
          "voiceKey": "ai-23-stage-6:trial-v4",
          "trial": {
            "sources": [
              {
                "id": "ai-23-stage-2",
                "label": "要照顾的伙伴"
              },
              {
                "id": "ai-23-stage-3",
                "label": "AI 的玩法"
              },
              {
                "id": "ai-23-stage-4",
                "label": "上一轮结果"
              },
              {
                "id": "ai-23-stage-5",
                "label": "改过的规则"
              }
            ],
            "options": [
              {
                "id": "a",
                "label": "这一轮每个人都能做一步",
                "feedback": "把让伙伴参与的那条规则讲给新玩家。"
              },
              {
                "id": "b",
                "label": "还有人只能看",
                "feedback": "找出那个人轮到哪一步卡住，改那一条规则。"
              },
              {
                "id": "c",
                "label": "缺伙伴，还没一起试",
                "feedback": "自己分演两个角色走一轮；等伙伴来了再验证。"
              }
            ]
          }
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
          "id": "application-use-v3",
          "type": "share-work",
          "title": "给第一次来的人做一张入场卡",
          "stimulus": "明天有人第一次来听班里的故事会。请你当小主人，做一张他能照着走的入场卡。",
          "materials": [
            {
              "label": "场地安排",
              "text": "进门先把鞋放在蓝垫上，再到窗边的圆垫坐下。"
            },
            {
              "label": "AI 帮你拟的短句",
              "text": "快来听故事！进门就找个喜欢的地方坐。"
            }
          ],
          "prompt": "把你决定贴出来的卡片说给家人。请他假装第一次进门指一指：鞋放哪儿，人坐哪儿？",
          "criteria": [
            "产出可直接给来宾使用的提示，能指引把鞋放蓝垫、到窗边圆垫坐下；语序、称呼和欢迎语可自定。“鞋放蓝垫，去窗边圆垫坐”即可；用“窗边的垫子”等能唯一辨认位置的短语亦可。",
            "对 AI 草稿完成了可观察的取舍或修订，最终作品足以用两个动作验收。直接贴出可用成品即证明作了决定，无需另讲制作经过、逐字引用 AI 或声称已经试玩。"
          ],
          "followUps": [
            "一位客人刚走进门，鞋该跟着卡片放到哪里？",
            "放好鞋以后，他能靠你的卡片找到自己的座位吗？"
          ],
          "voicePath": "assets/ai/learning-checks/ai-24-application-use-v3.mp3"
        },
        "goal": "我能选出自己想做的事，只把需要帮忙的一步交给 AI。",
        "questions": [
          {
            "id": "commission-one-piece",
            "prompt": "你给绘画桌做收拾卡，想让第一次来的伙伴也能把笔和纸放回去。AI 可以帮哪一步，你再怎样验收？",
            "choices": [
              {
                "id": "poem",
                "label": "请 AI 编一首收拾歌，歌押韵就可以贴。",
                "retryHint": "歌押韵很好听。新来的伙伴听完，能把桌上的笔放回真的笔盒吗？"
              },
              {
                "id": "sign",
                "label": "把真的收纳位置告诉 AI，请它缩成一句，再拿给伙伴试试能否放对。"
              },
              {
                "id": "invent",
                "label": "让 AI 猜两个顺手的位置，把猜到的位置写在卡上。",
                "retryHint": "AI 猜的位置可能和桌上的盒子对不上。先看哪个盒子真能收笔，再想怎样让伙伴也找得到。"
              }
            ],
            "answer": "sign",
            "explanation": "你知道物品真的放在哪儿，AI 可以帮你把话说短。伙伴照卡放对东西，就是这张卡好用的证据。",
            "retryHint": "这张卡给第一次来的人看，他最后应该能亲手做到什么？",
            "voicePath": "assets/ai/learning-checks/ai-24-commission-one-piece.mp3"
          }
        ],
        "bridge": {
          "sourceStageIds": [
            "ai-24-stage-1",
            "ai-24-stage-3"
          ],
          "prompt": "拿出这轮你自己的小作品，请家人当第一次看到它的人，用一下或听一遍。",
          "transfer": "对照开头的目标，选一个 AI 帮上忙的细节留下，或改一个让家人卡住的地方，再给他试。",
          "mode": "practice-product",
          "title": "给别人试用你的小作品",
          "voicePath": "assets/ai/learning-checks/ai-24-bridge-use-v3.mp3",
          "witness": "我当了一回使用者，孩子根据我尝试的结果决定保留或改动哪一处。",
          "completedInStage": "ai-24-stage-6"
        },
        "method": {
          "example": "雪芽想做一张贴在玩具筐上的小牌子。",
          "action": "她请 AI 帮忙想一句提醒，自己挑了“玩好送我回家”，又画上积木，贴到筐上。",
          "effect": "小北看了图，把积木放回这个筐。雪芽看到自己的牌子用上了。",
          "takeaway": "给作品定个小目标，请 AI 帮一小步，做出来给别人用一次。",
          "voicePath": "assets/ai/learning-checks/ai-24-method-v2.mp3"
        },
        "guide": {
          "method": "先说作品要给谁用、帮他做什么，把其中一小步交给 AI。",
          "tryIt": "先选一个用得上的建议，做出一小份作品，拿给要用的人试。",
          "check": "看他能不能照着做；卡在哪里，就改作品里的那一处。",
          "voicePath": "assets/ai/learning-checks/ai-24-guide-use-v3.mp3"
        },
        "extraApplications": [
          {
            "id": "application-use-b-v4",
            "type": "share-work",
            "title": "给小记者准备第一个问题",
            "stimulus": "班里办玩具交换会。你的小记者要问清来交换的朋友带了什么玩具。AI 给你的采访开头是“你好，你今天开心吗？”",
            "prompt": "把你准备让记者说的那句话念出来，再告诉家人，听什么样的回答就知道这句管用了。",
            "criteria": [
              "产出一句能向伙伴询问带来什么玩具的采访话。可保留问候、换句式或用自己的话全部重写。",
              "指出可检验的结果，如对方会说出玩具是什么，或举一个具体的预期回答。无需真实采访或引用 AI 的旧句。"
            ],
            "followUps": [
              "记者开口后，想打听玩具的哪件事？",
              "你听到朋友怎样回答，才知道记者问清了？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-24-use-b-v4.mp3"
          },
          {
            "id": "application-use-c-v4",
            "type": "share-work",
            "title": "自己给早餐摊设计一个小帮手",
            "stimulus": "娃娃早餐摊有两桌客人。一次送错了，因为两张订单看起来一模一样。你可以请 AI 帮想一个做法，再自己做好给送餐的伙伴用。",
            "prompt": "拿出你的点子：请 AI 帮哪一小步？你做出的东西，伙伴要怎样用才能送对桌？",
            "criteria": [
              "把一个相关且能在屏幕中完成的小任务交给 AI，如设计桌号、想图形、拟报单短句或想核对办法。可用“让它帮我……”等口语。",
              "说明人怎样落地和使用，例如订单和桌子配相同标记，送餐时对一对，或按桌号念单等。接受多种作品，能让伙伴区分两桌就可，无需真的已经送餐。"
            ],
            "followUps": [
              "你想做哪种标记或提示，可以请 AI 先出什么主意？",
              "伙伴拿着这份订单，具体怎样认出要送的那张桌子？"
            ],
            "voicePath": "assets/ai/learning-checks/ai-24-use-c-v4.mp3"
          }
        ]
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
      "contentVersion": 5,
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
          "instruction": "你想做件什么作品？选一个小项目，或自己定个目标。",
          "scene": "workshop",
          "choices": [
            {
              "id": "story",
              "label": "做一个小故事",
              "image": "assets/ai/materials-red-hat-story.webp",
              "requestText": "做一个小故事"
            },
            {
              "id": "invite",
              "label": "做一张邀请卡",
              "image": "assets/ai/paper.webp",
              "requestText": "做一张邀请卡"
            },
            {
              "id": "game",
              "label": "设计一个小玩法",
              "image": "assets/ai/covers/ai-05.webp",
              "requestText": "设计一个小玩法"
            }
          ],
          "allowCustom": true,
          "maxSelections": 1,
          "localOnly": false,
          "suggestedMinutes": 2,
          "id": "ai-24-stage-1",
          "voiceInstruction": "你想做件什么作品？选一个小项目，或自己定个目标。",
          "voiceKey": "ai-24-stage-1:choose-or-say",
          "customPrompt": "我想做自己的项目",
          "selectionHelp": "",
          "reflectionPrompt": "你想做什么作品？",
          "planEntry": "card-or-words"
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
          "selectionHelp": "你的作品里，哪一小步想请 AI 帮忙？",
          "reflectionPrompt": "你的作品里，哪一小步想请 AI 帮忙？",
          "planEntry": "own-words"
        },
        {
          "type": "live",
          "title": "只让工具帮我这一小步",
          "instruction": "可以画草图，核对自己的目标和要求，再请工具帮这一小步。",
          "scene": "workshop",
          "prompt": "按孩子亲自确认的项目目标和帮助范围，给一到两句候选、理解复述或方法提示。使用孩子选定或说出的项目目标，按孩子亲自说明的那一步给帮助。若目标是准备画图，帮助说明孩子想要的画面或下一小步，不声称已经生成图片。不替孩子把整件事做完；目标不明确时只问一个简短开放问题。如果本次附有孩子确认的黑白草图，只把实际线条当观察材料，不从黑白图猜真实颜色；颜色只用孩子明确说明的信息。图中意图以孩子自己的解释为准，看不清或信息不足时只问一个简短开放问题，不强迫先猜，也不为了练习制造误解。不按画得像不像、是否识别成功给孩子评分，不声称生成了图片。",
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
          "requestHelp": "前面选的卡或自己说的话会带上，可以再补一句；画不画由你决定。只发送本步预览并确认的草图。",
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
          "title": "请别人试用我的作品",
          "instruction": "把作品交给第一次看见它的人，请他照着用或听一遍。盯着他在哪一步能继续、在哪一步停住。",
          "scene": "workshop",
          "homeActivity": "可画、摆图卡、口头表演或做纸面作品。家长记录一次自主提问或取舍，不要求背概念，不要求成品精美。",
          "localOnly": true,
          "suggestedMinutes": 4,
          "id": "ai-24-stage-6",
          "voiceInstruction": "把作品交给第一次看见它的人，请他照着用或听一遍。盯着他在哪一步能继续、在哪一步停住。",
          "voiceKey": "ai-24-stage-6:trial-v4",
          "trial": {
            "sources": [
              {
                "id": "ai-24-stage-1",
                "label": "我做这件作品的目标"
              },
              {
                "id": "ai-24-stage-2",
                "label": "我借给 AI 的那一步"
              },
              {
                "id": "ai-24-stage-3",
                "label": "AI 的建议"
              },
              {
                "id": "ai-24-stage-4",
                "label": "我的取舍"
              },
              {
                "id": "ai-24-stage-5",
                "label": "后来的修改"
              }
            ],
            "options": [
              {
                "id": "a",
                "label": "使用者做到了我希望的事",
                "feedback": "留下帮到他的部分，把作品交给真正要用的人。"
              },
              {
                "id": "b",
                "label": "使用者在一处停住了",
                "feedback": "问清卡在哪，只改那一处，再交给他试。"
              },
              {
                "id": "c",
                "label": "还没有使用者",
                "feedback": "当一次第一次来的人，照作品走一遍；下次请别人再试。"
              }
            ]
          }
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
  ],
  "archivedApplications": {
    "ai-13": {
      "goal": "我能指出哪句是人提的请求，哪句是 AI 回的主意，再自己决定用不用。",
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
      }
    },
    "ai-14": {
      "goal": "我能挑一件 AI 可以帮的小事，再看看它的回答能不能用上。",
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
      }
    },
    "ai-15": {
      "goal": "我能分出哪一步可以请 AI 出主意，哪一步要人自己动手。",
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
        ],
        "voicePath": "assets/ai/learning-checks/ai-15-application.mp3"
      }
    },
    "ai-16": {
      "goal": "我能告诉 AI 想请谁来做什么，再检查它有没有听清我的意思。",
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
        ],
        "voicePath": "assets/ai/learning-checks/ai-16-application.mp3"
      }
    },
    "ai-17": {
      "goal": "我能给原来的主意加一个需要，再检查新办法有没有顾到它。",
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
      }
    },
    "ai-18": {
      "goal": "我能告诉 AI 刚才哪一部分要留着、哪一部分想接着改。",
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
      }
    },
    "ai-19": {
      "goal": "我能告诉 AI 卡在哪里，问它先检查什么，再用自己的手试一试。",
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
      }
    },
    "ai-20": {
      "goal": "我能指出看得见的线索，也能说出哪件事还看不出来。",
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
        ],
        "voicePath": "assets/ai/learning-checks/ai-20-application.mp3"
      }
    },
    "ai-21": {
      "goal": "我能亲手试 AI 的办法，用试出来的结果决定怎么改。",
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
        ],
        "voicePath": "assets/ai/learning-checks/ai-21-application.mp3"
      }
    },
    "ai-22": {
      "goal": "我能挑出 AI 的故事里想借的一点，把自己喜欢的结尾讲出来。",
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
        ],
        "voicePath": "assets/ai/learning-checks/ai-22-application.mp3"
      }
    },
    "ai-23": {
      "goal": "我能看出一条规则让谁玩不到，再改一下，让伙伴也有机会。",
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
      }
    },
    "ai-24": {
      "goal": "我能选出自己想做的事，只把需要帮忙的一步交给 AI。",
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
        ],
        "voicePath": "assets/ai/learning-checks/ai-24-application.mp3"
      }
    }
  }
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
