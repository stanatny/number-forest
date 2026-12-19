/* Each line supplies one picture, two target forms and a sentence in each
 * language. Only the active language is included in the child's course. */
(function(root){
  'use strict';
  const groups = `
早餐时间|Breakfast
5apple 苹果 apple 我咬了一口苹果。 I bite into an apple.
0pear 梨 pear 梨是甜的。 This pear is sweet.
1bread 面包 bread 我把面包分成两半。 Cut the bread in half.
1egg 鸡蛋 egg 鸡蛋的壳裂开了。 The egg has a crack.
0milk 牛奶 milk 早上喝一杯牛奶。 I drink milk in the morning.

摆好餐桌|Set the table
0cup 杯子 cup 我的杯子有个把手。 My cup has a handle.
1bowl 碗 bowl 请给我一个小碗。 My soup is in a bowl.
0plate 盘子 plate 把点心放进盘子。 Put the snack on the plate.
0fork 叉子 fork 我用叉子吃水果。 I eat fruit with a fork.
0spoon 勺子 spoon 用勺子喝汤吧。 Have some soup with a spoon.

找找看|Around the room
0chair 椅子 chair 我把椅子拉出来。 Pull out the chair.
0bed 小床 bed 我的小床真舒服。 My bed is soft.
0lamp 台灯 lamp 天黑了，打开台灯。 Turn on the lamp.
3window 窗户 window 窗户外面有只鸟。 A bird is outside the window.
2door 门 door 请把门关好。 Please close the door.

我的小书包|Ready for school
0bag 书包 bag 背上书包去上学。 My bag is on my back.
0book 书本 book 我翻开书本。 Open the book.
0pencil 铅笔 pencil 我用铅笔画圆。 Draw a circle with a pencil.
1pen 钢笔 pen 给钢笔盖好笔帽。 Put the cap on the pen.
0lunchbox 饭盒 lunchbox 午饭装在饭盒里。 Lunch is in my lunchbox.

穿好再出门|Getting dressed
0hat 帽子 hat 把帽子戴在头上。 The hat goes on my head.
0coat 外套 coat 穿好外套再出门。 Put on your coat.
0scarf 围巾 scarf 围巾围在脖子上。 My scarf keeps me warm.
1shoe 鞋子 shoe 我找到一只鞋子。 I found one shoe.
1sock 袜子 sock 这只袜子有点小。 This sock is too small.

一起动一动|Move with me
2clap 拍手 clap 大家一起拍手。 Clap your hands.
2jump 跳 jump 我能跳得很高。 I can jump up high.
2sit 坐下 sit 请坐下休息一会儿。 Sit down for a rest.
2stand 站起来 stand 请站起来看前面。 Stand up and look ahead.
2walk 走路 walk 我们走路去公园。 We walk to the park.

从头到脚|Head to toe
1nose 鼻子 nose 我用鼻子闻花香。 My nose can smell a flower.
2mouth 嘴巴 mouth 张开嘴巴唱歌。 Open your mouth and sing.
2ears 耳朵 ears 我用耳朵听故事。 I listen with my ears.
2knee 膝盖 knee 弯一弯膝盖。 Bend one knee.
1feet 双脚 feet 双脚踩在地上。 Put both feet on the floor.

小动物见面会|Animal friends
5cat 小猫 cat 小猫轻轻地叫。 The cat says meow.
5dog 小狗 dog 小狗摇摇尾巴。 The dog wags its tail.
3deer 小鹿 deer 小鹿跑进了树林。 A deer runs into the woods.
3fish 小鱼 fish 小鱼在水里游。 A fish swims in the water.
0crab 螃蟹 crab 螃蟹横着走。 A crab walks sideways.

种一座花园|Watch it grow
5seed 种子 seed 把种子种在土里。 Put a seed in the soil.
5sprout 嫩芽 sprout 嫩芽从土里冒出来。 A sprout pops up.
0leaf 叶子 leaf 一片叶子飘下来。 A leaf falls down.
5flower 花 flower 这朵花真香。 This flower smells sweet.
1tree 大树 tree 大树下很凉快。 It is cool under the tree.

今天的天气|Weather watch
2sunny 晴天 sunny 晴天可以晒被子。 It is sunny today.
2rainy 雨天 rainy 雨天记得带伞。 I wear boots on a rainy day.
2snowy 雪天 snowy 雪天可以堆雪人。 We play outside on a snowy day.
1wind 风 wind 风把叶子吹跑了。 The wind blows the leaves away.
5moon 月亮 moon 月亮挂在夜空里。 The moon is in the night sky.

池塘边|By the pond
1pond 池塘 pond 池塘里长着荷叶。 There are leaves on the pond.
2stream 小溪 stream 小溪里的水流得真快。 The stream runs fast.
1bridge 小桥 bridge 我们走过小桥。 We cross the bridge.
5mountain 高山 mountain 高山的顶上有雪。 There is snow on the mountain.
2field 田野 field 田野一片绿。 The field is green.

出海啦|Out at sea
5boat 小船 boat 小船扬起了帆。 The boat has a sail.
2gull 小鸟 bird 小鸟飞得高。 The bird flies high.
2seal 海豹 seal 海豹游上了岸。 The seal swims to shore.
0shell 贝壳 shell 我在沙滩上捡到贝壳。 I found a shell on the beach.
2sailor 水手 sailor 水手在开船。 The sailor steers the boat.

下雨也要出门|A wet day
3umbrella 雨伞 umbrella 打开雨伞挡雨。 Open the umbrella.
0boots 雨靴 boots 穿上雨靴踩水。 My boots keep my feet dry.
1towel 毛巾 towel 用毛巾擦干手。 Dry your hands with a towel.
2bucket 水桶 bucket 水桶里接满了雨水。 The bucket is full of rain.
2roof 屋顶 roof 雨点落在屋顶上。 Rain falls on the roof.

公园散步|A walk in the park
1gate 大门 gate 我在大门口等你。 Meet me at the gate.
2road 道路 road 道路通向远方。 The road goes up a hill.
0bench 长椅 bench 坐在长椅上休息。 Rest on the bench.
2fence 栅栏 fence 栅栏围着花园。 A fence goes around the garden.
1shop 商店 shop 商店开门了。 The shop is open.

玩具和小工具|Toys and tools
0bell 铃铛 bell 摇一摇小铃铛。 Ring the bell.
0teddy 玩具熊 teddy 我抱着玩具熊。 Give the teddy a hug.
0key 钥匙 key 钥匙能打开锁。 The key opens the lock.
4cube 方块 cube 把方块叠起来。 Put the cube on top.
2rope 绳子 rope 绳子打了个结。 There is a knot in the rope.

把东西收好|Tidy up
0basket 篮子 basket 水果放进篮子里。 Put fruit in the basket.
0box 盒子 box 打开盒子看一看。 Open the box.
2shelf 架子 shelf 把玩具摆在架子上。 Toys go on the shelf.
3cupboard 柜子 cupboard 柜子的门关上了。 The cupboard is shut.
0bottle 水瓶 bottle 记得带上水瓶。 Take your bottle with you.

准备野餐|Pack a picnic
0map 地图 map 打开地图找路。 Find the path on the map.
2sandwich 三明治 sandwich 我们分着吃三明治。 We share a sandwich.
1blanket 毯子 blanket 把毯子铺在草地上。 Spread the blanket on the grass.
2water-glass 水 water 我渴了，想喝水。 I need a drink of water.
4tray 托盘 tray 托盘上可以放点心。 Carry the food on a tray.

早晚问好|Hello and goodbye
2morning 早晨 morning 早晨，太阳出来了。 It is morning.
2night-boat 夜晚 night 夜晚，星星亮了。 Stars shine at night.
4clock 时钟 clock 看看时钟，几点了？ Look at the clock.
2bedtime 睡觉 sleep 该闭上眼睛睡觉了。 Close your eyes and sleep.
2goodbye 再见 goodbye 走的时候说再见。 Say goodbye to your friends.

找一找颜色|Find a colour
1red-cup 红色 red 这个杯子是红色的。 The cup is red.
1blue-cup 蓝色 blue 这个杯子是蓝色的。 The cup is blue.
2green-cap 绿色 green 我喜欢这顶绿色的帽子。 My cap is green.
2yellow-hat 黄色 yellow 这是一顶黄色的帽子。 My hat is yellow.
0tin 银色 silver 这个罐子是银色的。 The tin is silver.

谁在我身边|People I know
2mum 妈妈 mum 妈妈抱着我。 My mum gives me a hug.
1dad 爸爸 dad 爸爸牵着我的手。 Dad holds my hand.
1grandma 奶奶 grandma 奶奶给我织毛衣。 Grandma is knitting.
2sister 女孩 girl 女孩穿着黄衣服。 The girl wears yellow.
2sam 男孩 boy 男孩围着红围巾。 The boy has a red scarf.

点心有几块|Count the cookies
6one 一 one 一块饼干。 I have one cookie.
6two 二 two 这里有两块饼干，数到二。 I see two cookies.
6three 三 three 盘子里有三块饼干。 There are three cookies.
6four 四 four 四块饼干摆得真整齐。 Count four cookies.
6five 五 five 五块饼干一起分享。 Share five cookies.

图形印章|Shape stamps
6circle 圆形 circle 圆形没有角。 A circle is round.
6triangle 三角形 triangle 三角形有三个角。 A triangle has three corners.
6square 正方形 square 正方形的四条边一样长。 A square has four equal sides.
6star 星星 star 画一颗星星。 Draw a star.
6heart 爱心 heart 这颗爱心送给你。 This heart is for you.

小球藏在哪|Where is the ball?
6in 里面 in 小球在盒子里面。 The ball is in the box.
6on 上面 on 小球放在盒子上面。 The ball is on the box.
6under 下面 under 小球在桌子下面。 The ball is under the table.
6between 中间 between 小球在两个盒子中间。 The ball is between two boxes.
6beside 旁边 beside 小球在盒子旁边。 The ball is beside the box.

箭头带路|Follow the arrows
6left 左 left 向左转。 Turn left.
6right 右 right 向右转。 Turn right.
6up 向上 up 箭头向上指。 Point up.
6down 向下 down 箭头向下指。 Point down.
6around 转圈 around 跟着箭头转圈。 Turn around.
`.trim().split('\n\n');
  const folders=['preschool/props','preschool/bay-cards','preschool/bay-actions','preschool/oasis-cards','preschool/forest-studio','languages','preschool/word-pictures'];
  for(const english of [false,true]){
    const lang=english?'en':'zh';
    const pick=(zh,en)=>english?en:zh;
    groups.forEach((block,g)=>{
      const [titles,...lines]=block.split('\n');
      const title=pick(...titles.split('|'));
      const cards=lines.map(line=>{
        const [file,zh,en,cn,...sentence]=line.split(' ');
        const art='assets/'+folders[file[0]]+'/'+file.slice(1)+(file[0]==='6'?'.svg':'.webp');
        const word=pick(zh,en);
        return {word, art, example:pick(cn,sentence.join(' '))};
      });
      const topic=pick('生活词卡','Word pictures')+' · '+(1+Math.floor(g/4));
      const words=cards.map(card=>card.word);
      const questions=[];
      // Hearing the meaning and recognising the printed form are independent attempts.
      for(const [mode,order] of [['listen',[1,3,0,4,2]],['read',[4,0,2,1,3]]]){
        order.forEach(i=>{
          const hear=mode==='listen', card=cards[i];
          const bank=[i,(i+(hear?1:2))%5,(i+(hear?3:4))%5].map(j=>cards[j]);
          const prompt=hear?pick('听一听，找出对应的图。','Listen and find the picture.'):pick('看图，自己读一读。哪个词和图相配？','Look at the picture. Which word matches?');
          questions.push({prompt,skill:pick(hear?'听句选图':'看图认词',hear?'Listen and find':'Read and match'),
            target:card.word,wordMode:mode,silentOptions:true,options:bank.map(x=>x.word),answer:0,
            explain:card.example,...(hear?{listen:card.example,optionArt:bank.map(x=>x.art)}:
              {wordPicture:card.art,independentSource:true,spokenPrompt:prompt})});
        });
      }
      (root.BridgeCourses||=[]).push({
        id:'bridge-'+lang+'-'+(13+g),subject:pick('chinese','english'),title,topic,
        goal:words.join(pick('、', ' · ')),keywords:words,wordList:words,cover:cards[0].art,
        pages:cards.map(c=>({title:c.word,text:c.example,art:c.art})),questions,
        transfer:pick('合上词卡。换个地方，选两个词各说一句新话。','Put the cards away. Use two words in new sentences.')
      });
    });
  }
})(globalThis);
