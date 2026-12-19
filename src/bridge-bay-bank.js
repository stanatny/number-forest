/* Each lesson pairs one listening sentence with a different reading context.
 * Vocabulary cross-check: Cambridge English, Pre A1 Starters A-Z (2025), pp. 4-7.
 * https://www.cambridgeenglish.org/images/506166-starters-movers-flyers-word-list-2025.pdf
 * The bank includes the earlier picture words and everyday extensions. */
globalThis.BridgeBayBank = [
  {title: "A first meeting", stage: "People and feelings", items: [
    {word: "hello", example: "I say hello at the gate.", hint: "We meet for the first time. I say ___!", wrong: ["name","friend"]},
    {word: "name", example: "My name is Finn.", hint: "What is your ___? I am Piper.", wrong: ["hello","goodbye"]},
    {word: "friend", example: "My friend shares a snack.", hint: "We play together. You are my best ___.", wrong: ["wave","goodbye"]},
    {word: "wave", example: "I wave from the bus.", hint: "Can you ___ your hand?", wrong: ["friend","name"]},
    {word: "goodbye", example: "Say goodbye to the ducks.", hint: "We are going home. Time to say ___!", wrong: ["name","wave"]}
  ]},
  {title: "At our house", stage: "People and feelings", items: [
    {word: "mum", example: "My mum reads to me.", hint: "My mother likes to be called ___.", wrong: ["dad","family"]},
    {word: "dad", example: "My dad makes pancakes.", hint: "I call my father ___.", wrong: ["baby","home"]},
    {word: "baby", example: "The baby is asleep.", hint: "A tiny ___ drinks milk and wears a nappy.", wrong: ["family","mum"]},
    {word: "family", example: "Our family eats together.", hint: "My parents and I are a ___.", wrong: ["home","dad"]},
    {word: "home", example: "I walk home with you.", hint: "School is over. Let's go ___.", wrong: ["mum","baby"]}
  ]},
  {title: "Family photos", stage: "People and feelings", items: [
    {word: "grandma", example: "My grandma tells jokes.", hint: "My dad's mum is my ___.", wrong: ["grandpa","brother"]},
    {word: "grandpa", example: "My grandpa can dance.", hint: "My mum's dad is my ___.", wrong: ["sister","cousin"]},
    {word: "sister", example: "My sister paints a boat.", hint: "I am a boy. My parents have one girl. She is my ___.", wrong: ["brother","grandma"]},
    {word: "brother", example: "My brother likes trains.", hint: "I am a girl. My parents have one boy. He is my ___.", wrong: ["cousin","grandpa"]},
    {word: "cousin", example: "My cousin lives nearby.", hint: "My aunt's child is my ___.", wrong: ["grandma","sister"]}
  ]},
  {title: "Who is here?", stage: "People and feelings", items: [
    {word: "boy", example: "A boy helps me up.", hint: "My little brother is a ___.", wrong: ["woman","people"]},
    {word: "girl", example: "The girl has a kite.", hint: "My little sister is a ___.", wrong: ["man","people"]},
    {word: "man", example: "A man holds the door.", hint: "My uncle is a tall ___.", wrong: ["girl","people"]},
    {word: "woman", example: "The woman rides a bike.", hint: "My aunt is a ___.", wrong: ["boy","people"]},
    {word: "people", example: "Four people play cards.", hint: "How many ___ are on the bus?", wrong: ["girl","woman"]}
  ]},
  {title: "Faces in the mirror", stage: "People and feelings", items: [
    {word: "nose", example: "My nose feels cold.", hint: "I smell the soup with my ___.", wrong: ["mouth","eye"]},
    {word: "mouth", example: "My mouth is full.", hint: "My teeth are in my ___.", wrong: ["ears","hair"]},
    {word: "ears", example: "The rabbit has long ears.", hint: "I hear a drum with my ___.", wrong: ["eye","nose"]},
    {word: "eye", example: "I shut one eye.", hint: "I can see with one ___.", wrong: ["hair","mouth"]},
    {word: "hair", example: "My hair is wet.", hint: "I use a comb on my ___.", wrong: ["nose","ears"]}
  ]},
  {title: "From head to heel", stage: "People and feelings", items: [
    {word: "head", example: "I nod my head.", hint: "My hat sits on my ___.", wrong: ["hand","feet"]},
    {word: "hand", example: "I raise my hand.", hint: "I have five fingers on each ___.", wrong: ["knee","arm"]},
    {word: "knee", example: "There is a patch on my knee.", hint: "My leg bends at the ___.", wrong: ["feet","head"]},
    {word: "feet", example: "I wash my feet.", hint: "My shoes go on my ___.", wrong: ["arm","hand"]},
    {word: "arm", example: "A bird lands on my arm.", hint: "I put one ___ through a sleeve.", wrong: ["head","knee"]}
  ]},
  {title: "How I feel", stage: "People and feelings", items: [
    {word: "happy", example: "I feel happy at the beach.", hint: "I smile with joy. I am ___.", wrong: ["tired","scared"]},
    {word: "sad", example: "The last page makes me sad.", hint: "I miss my dog. I feel so blue and ___.", wrong: ["happy","tired"]},
    {word: "angry", example: "I count to ten when I feel angry.", hint: "I am so mad! I feel ___.", wrong: ["scared","happy"]},
    {word: "tired", example: "We feel tired after the walk.", hint: "I keep yawning. I am ___.", wrong: ["sad","angry"]},
    {word: "scared", example: "I feel scared in the dark.", hint: "I am afraid of that noise. I feel ___.", wrong: ["happy","angry"]}
  ]},
  {title: "What I need", stage: "People and feelings", items: [
    {word: "hungry", example: "I am hungry after school.", hint: "I need food. I am ___.", wrong: ["thirsty","hot"]},
    {word: "thirsty", example: "The dog looks thirsty.", hint: "I need a drink. I am ___.", wrong: ["cold","help"]},
    {word: "cold", example: "My fingers feel cold.", hint: "I need a coat. I feel ___.", wrong: ["hot","hungry"]},
    {word: "hot", example: "The soup is hot.", hint: "I need a fan. I feel ___.", wrong: ["help","thirsty"]},
    {word: "help", example: "Can you help me?", hint: "I can't lift this alone. I need ___.", wrong: ["hungry","cold"]}
  ]},
  {title: "Kind words", stage: "People and feelings", items: [
    {word: "please", example: "More rice, please.", hint: "May I have a turn, ___?", wrong: ["yes","no"]},
    {word: "thanks", example: "Many thanks for the card.", hint: "You helped me. I want to say ___.", wrong: ["please","no"]},
    {word: "sorry", example: "I am sorry I was late.", hint: "I broke your cup. I am so ___!", wrong: ["thanks","yes"]},
    {word: "yes", example: "Say yes if you want a turn.", hint: "Can birds fly? ___, they can.", wrong: ["no","sorry"]},
    {word: "no", example: "There is no juice left.", hint: "Can a fish read? ___, it can't.", wrong: ["yes","please"]}
  ]},
  {title: "A little choice", stage: "People and feelings", items: [
    {word: "like", example: "I like your song.", hint: "This cloud looks ___ a ship.", wrong: ["or","favourite"]},
    {word: "want", example: "I want a big hug.", hint: "I really ___ to have that toy. May I buy it?", wrong: ["favourite","or"]},
    {word: "choose", example: "You can choose a hat.", hint: "Pick one of these two. It is your turn to ___.", wrong: ["or","favourite"]},
    {word: "or", example: "Tea or milk?", hint: "Do we walk ___ ride?", wrong: ["like","choose"]},
    {word: "favourite", example: "Blue is my favourite colour.", hint: "I love cats best. They are my ___.", wrong: ["or","want"]}
  ]},
  {title: "Around the table", stage: "Food and meals", items: [
    {word: "breakfast", example: "We have breakfast at eight.", hint: "We eat ___ when we get up in the morning.", wrong: ["lunch","dinner"]},
    {word: "lunch", example: "I bring lunch to school.", hint: "We eat ___ at noon.", wrong: ["breakfast","dinner"]},
    {word: "dinner", example: "My uncle cooks dinner.", hint: "Our evening meal is ___.", wrong: ["lunch","breakfast"]},
    {word: "eat", example: "We eat with clean hands.", hint: "I can ___ a whole banana.", wrong: ["drink","breakfast"]},
    {word: "drink", example: "Can I drink some juice?", hint: "I use a straw to ___ my milk.", wrong: ["lunch","eat"]}
  ]},
  {title: "A morning snack", stage: "Food and meals", items: [
    {word: "bread", example: "Here is some warm bread.", hint: "We cut a loaf of ___.", wrong: ["egg","apple"]},
    {word: "egg", example: "I boil an egg.", hint: "A hen lays an ___.", wrong: ["milk","banana"]},
    {word: "milk", example: "I pour milk on my oats.", hint: "A cow gives us ___ to drink.", wrong: ["apple","bread"]},
    {word: "apple", example: "This apple is crunchy.", hint: "I pick a red ___ from the tree.", wrong: ["banana","egg"]},
    {word: "banana", example: "We split a banana.", hint: "Peel the long yellow ___.", wrong: ["bread","milk"]}
  ]},
  {title: "At my place", stage: "Food and meals", items: [
    {word: "cup", example: "I fill my cup with tea.", hint: "I sip hot tea from a ___ with a handle.", wrong: ["plate","fork"]},
    {word: "bowl", example: "The bowl is deep.", hint: "I pour soup into a deep round ___.", wrong: ["plate","fork"]},
    {word: "plate", example: "Here is a clean plate.", hint: "A flat dish for my toast is a ___.", wrong: ["fork","spoon"]},
    {word: "fork", example: "I drop my fork.", hint: "I pick up peas with the points of my ___.", wrong: ["cup","plate"]},
    {word: "spoon", example: "My spoon is shiny.", hint: "I scoop up soup with my ___.", wrong: ["plate","cup"]}
  ]},
  {title: "In the fruit bag", stage: "Food and meals", items: [
    {word: "pear", example: "The pear feels soft.", hint: "My green ___ has a narrow top and a fat bottom.", wrong: ["grape","lemon"]},
    {word: "grape", example: "I pick a purple grape.", hint: "Dry a little purple ___ to make a raisin.", wrong: ["pear","watermelon"]},
    {word: "lemon", example: "We cut a lemon.", hint: "Squeeze a sour yellow ___ into tea.", wrong: ["grape","orange"]},
    {word: "watermelon", example: "We share a watermelon.", hint: "This big green ___ is red inside.", wrong: ["grape","lemon"]},
    {word: "orange", example: "I peel an orange.", hint: "I peel a round fruit the colour of a carrot. It is an ___.", wrong: ["pear","watermelon"]}
  ]},
  {title: "A fruit stall", stage: "Food and meals", items: [
    {word: "pineapple", example: "The pineapple is sweet.", hint: "My ___ has a spiky green crown.", wrong: ["kiwi","mango"]},
    {word: "kiwi", example: "I cut the kiwi in half.", hint: "This fuzzy brown ___ is bright green inside.", wrong: ["coconut","lime"]},
    {word: "coconut", example: "I taste fresh coconut.", hint: "Crack the hard shell to get ___ milk.", wrong: ["mango","pineapple"]},
    {word: "mango", example: "I put mango in my yogurt.", hint: "This sweet yellow ___ has one big flat seed.", wrong: ["lime","kiwi"]},
    {word: "lime", example: "My lime rolls away.", hint: "This sour green ___ looks like a little lemon.", wrong: ["pineapple","coconut"]}
  ]},
  {title: "From the garden", stage: "Food and meals", items: [
    {word: "carrot", example: "A rabbit bites a carrot.", hint: "I pull a long orange ___ out of the ground.", wrong: ["onion","pea"]},
    {word: "onion", example: "We add an onion.", hint: "My eyes water when I cut an ___.", wrong: ["potato","tomato"]},
    {word: "potato", example: "I mash a potato.", hint: "We make fries from a ___.", wrong: ["pea","carrot"]},
    {word: "pea", example: "A little pea rolls off.", hint: "One round green ___ falls out of its pod.", wrong: ["tomato","onion"]},
    {word: "tomato", example: "We slice a tomato.", hint: "We make red ketchup from a ___.", wrong: ["carrot","potato"]}
  ]},
  {title: "What is cooking?", stage: "Food and meals", items: [
    {word: "rice", example: "I scoop some rice.", hint: "We cook tiny white grains of ___.", wrong: ["chicken","burger"]},
    {word: "chicken", example: "We have chicken for tea.", hint: "A chick grows into a ___.", wrong: ["sandwich","rice"]},
    {word: "sandwich", example: "I pack a sandwich.", hint: "Two slices of bread with cheese inside make a ___.", wrong: ["chicken","sausage"]},
    {word: "burger", example: "I bite my burger.", hint: "Put a round bit of meat in a bun to make a ___.", wrong: ["rice","sausage"]},
    {word: "sausage", example: "We grill a sausage.", hint: "This long thin roll of meat is a ___.", wrong: ["chicken","sandwich"]}
  ]},
  {title: "A birthday treat", stage: "Food and meals", items: [
    {word: "birthday", example: "Today is my birthday.", hint: "I am six today. It is my ___!", wrong: ["cake","ice cream"]},
    {word: "cake", example: "We bake a cake.", hint: "We put candles on a round ___.", wrong: ["candy","birthday"]},
    {word: "chocolate", example: "I like dark chocolate.", hint: "Cocoa beans give us ___.", wrong: ["birthday","candy"]},
    {word: "ice cream", example: "My ice cream is melting.", hint: "I get two frozen scoops of ___ in a cone.", wrong: ["cake","candy"]},
    {word: "candy", example: "We share the candy.", hint: "A lollipop is a kind of ___.", wrong: ["ice cream","birthday"]}
  ]},
  {title: "Something to drink", stage: "Food and meals", items: [
    {word: "water", example: "My dog needs water.", hint: "Rain is made of ___.", wrong: ["lemonade","bottle"]},
    {word: "juice", example: "I spill my juice.", hint: "We squeeze grapes to make grape ___.", wrong: ["water","glass"]},
    {word: "lemonade", example: "I make cold lemonade.", hint: "Mix lemon juice, water and sugar to make ___.", wrong: ["glass","bottle"]},
    {word: "glass", example: "My glass is empty.", hint: "I can see through the clear ___ in a window.", wrong: ["water","juice"]},
    {word: "bottle", example: "This bottle has a lid.", hint: "Twist the cap off the ___.", wrong: ["lemonade","glass"]}
  ]},
  {title: "A picnic for two", stage: "Food and meals", items: [
    {word: "basket", example: "My basket is heavy.", hint: "We carry the eggs in a woven ___ with a handle.", wrong: ["blanket","tray"]},
    {word: "blanket", example: "We sit on a blanket.", hint: "I pull a soft ___ over me in bed.", wrong: ["basket","lunchbox"]},
    {word: "tray", example: "I carry the tray.", hint: "Our cups sit on a flat ___ with a rim.", wrong: ["basket","food"]},
    {word: "lunchbox", example: "My lunchbox is green.", hint: "I pack my school meal in a little ___.", wrong: ["blanket","food"]},
    {word: "food", example: "We bring food to share.", hint: "Bread and cheese are kinds of ___.", wrong: ["blanket","tray"]}
  ]},
  {title: "Inside the house", stage: "Home and clothes", items: [
    {word: "house", example: "Our house has a garden.", hint: "My family lives in a little ___ with a red roof.", wrong: ["kitchen","bedroom"]},
    {word: "kitchen", example: "We cook in the kitchen.", hint: "The oven is in the ___.", wrong: ["bathroom","bedroom"]},
    {word: "bedroom", example: "My bedroom is upstairs.", hint: "I sleep in my own ___.", wrong: ["house","bathroom"]},
    {word: "bathroom", example: "The bathroom has blue tiles.", hint: "We brush our teeth in the ___ by the bath.", wrong: ["bedroom","living room"]},
    {word: "living room", example: "We chat in the living room.", hint: "The sofa and TV are in the ___.", wrong: ["kitchen","bathroom"]}
  ]},
  {title: "A cosy corner", stage: "Home and clothes", items: [
    {word: "chair", example: "I pull up a chair.", hint: "One person can sit on this ___ at a desk.", wrong: ["lamp","rug"]},
    {word: "sofa", example: "I rest on the sofa.", hint: "Three people sit together on a soft ___.", wrong: ["lamp","rug"]},
    {word: "bed", example: "The bed has two pillows.", hint: "At night I sleep under the covers in my ___.", wrong: ["chair","lamp"]},
    {word: "lamp", example: "My lamp looks like a fish.", hint: "It is dark. I switch on my reading ___.", wrong: ["sofa","bed"]},
    {word: "rug", example: "The rug has stripes.", hint: "A small ___ lies on the floor by my bed.", wrong: ["chair","sofa"]}
  ]},
  {title: "Our front steps", stage: "Home and clothes", items: [
    {word: "door", example: "I open the door.", hint: "We knock on the front ___ to come in.", wrong: ["key","roof"]},
    {word: "window", example: "Rain hits the window.", hint: "I look out through a pane of glass in the ___.", wrong: ["roof","bell"]},
    {word: "key", example: "Here is the key.", hint: "Turn the ___ in the lock.", wrong: ["window","bell"]},
    {word: "roof", example: "Our roof is red.", hint: "A chimney sticks up from the ___.", wrong: ["door","window"]},
    {word: "bell", example: "Can you hear the bell?", hint: "Press the button to ring the ___.", wrong: ["key","roof"]}
  ]},
  {title: "Room for toys", stage: "Home and clothes", items: [
    {word: "box", example: "The box is empty.", hint: "I fold cardboard into a ___ with a lid.", wrong: ["wall","floor"]},
    {word: "shelf", example: "We put shells on the shelf.", hint: "I keep books on a long flat board called a ___.", wrong: ["floor","box"]},
    {word: "cupboard", example: "I shut the cupboard.", hint: "The plates are behind the kitchen ___ doors.", wrong: ["box","floor"]},
    {word: "floor", example: "The floor is wet.", hint: "We walk on the ___ inside our house.", wrong: ["shelf","cupboard"]},
    {word: "wall", example: "Our wall is white.", hint: "We hang a picture on the ___.", wrong: ["box","cupboard"]}
  ]},
  {title: "Time to wash", stage: "Home and clothes", items: [
    {word: "bath", example: "I take a warm bath.", hint: "I sit in a ___ full of bubbles.", wrong: ["towel","clean"]},
    {word: "towel", example: "My towel has stars.", hint: "Dry your hands with a ___.", wrong: ["mirror","dirty"]},
    {word: "mirror", example: "I smile in the mirror.", hint: "I can see my own face in the ___.", wrong: ["clean","bath"]},
    {word: "clean", example: "My shoes are clean.", hint: "I washed the mud off. My boots are ___ now.", wrong: ["dirty","towel"]},
    {word: "dirty", example: "These socks are dirty.", hint: "There is mud on my hands. They are ___.", wrong: ["bath","mirror"]}
  ]},
  {title: "A chilly walk", stage: "Home and clothes", items: [
    {word: "coat", example: "I button my coat.", hint: "I wear a warm ___ over my shirt in winter.", wrong: ["scarf","sock"]},
    {word: "scarf", example: "We share a long scarf.", hint: "I wrap a woolly ___ around my neck.", wrong: ["hat","boots"]},
    {word: "hat", example: "The wind takes my hat.", hint: "I put a warm ___ on my head.", wrong: ["sock","coat"]},
    {word: "sock", example: "I lost one sock.", hint: "I pull a soft ___ on before my shoe.", wrong: ["boots","scarf"]},
    {word: "boots", example: "I splash in my boots.", hint: "My rain ___ keep both feet dry.", wrong: ["coat","hat"]}
  ]},
  {title: "Ready to go", stage: "Home and clothes", items: [
    {word: "shoe", example: "One shoe is untied.", hint: "I tie the laces on my left ___.", wrong: ["glasses","umbrella"]},
    {word: "glasses", example: "My glasses are round.", hint: "I wear ___ to see small words.", wrong: ["umbrella","bag"]},
    {word: "umbrella", example: "My umbrella is yellow.", hint: "Open the ___ over your head in the rain.", wrong: ["glasses","bag"]},
    {word: "bag", example: "My bag feels heavy.", hint: "My school books go in my ___.", wrong: ["umbrella","wear"]},
    {word: "wear", example: "I wear a blue shirt.", hint: "What shall I ___ to the party?", wrong: ["shoe","umbrella"]}
  ]},
  {title: "In my wardrobe", stage: "Home and clothes", items: [
    {word: "shirt", example: "My shirt has buttons.", hint: "I tuck my ___ into my trousers.", wrong: ["dress","shorts"]},
    {word: "jeans", example: "My jeans are new.", hint: "These blue denim trousers are ___.", wrong: ["dress","shirt"]},
    {word: "dress", example: "I dance in my dress.", hint: "A skirt and a top in one piece make a ___.", wrong: ["jeans","shorts"]},
    {word: "shorts", example: "We run in shorts.", hint: "It is hot. I wear ___ that end above my knees.", wrong: ["shirt","dress"]},
    {word: "jacket", example: "My jacket has a hood.", hint: "I zip up my rain ___ over my sweater.", wrong: ["jeans","shorts"]}
  ]},
  {title: "A day at home", stage: "Home and clothes", items: [
    {word: "morning", example: "It is a bright morning.", hint: "We get up at sunrise in the ___.", wrong: ["evening","night"]},
    {word: "afternoon", example: "We play all afternoon.", hint: "It is two hours past noon. Good ___!", wrong: ["morning","clock"]},
    {word: "evening", example: "The sky is pink this evening.", hint: "The sun is setting. It is early ___.", wrong: ["morning","clock"]},
    {word: "night", example: "An owl calls at night.", hint: "I see stars in the dark ___ sky.", wrong: ["morning","afternoon"]},
    {word: "clock", example: "Our clock ticks.", hint: "The hands on the ___ tell the time.", wrong: ["afternoon","evening"]}
  ]},
  {title: "Good night", stage: "Home and clothes", items: [
    {word: "sleep", example: "Bears sleep in winter.", hint: "I shut my eyes and go to ___ in bed.", wrong: ["today","day"]},
    {word: "wake", example: "I wake at seven.", hint: "My alarm rings to ___ me up.", wrong: ["dream","today"]},
    {word: "dream", example: "I dream about space.", hint: "I flew in my sleep. It was a ___.", wrong: ["day","wake"]},
    {word: "today", example: "It is cold today.", hint: "Yesterday was Monday. It is Tuesday ___.", wrong: ["sleep","wake"]},
    {word: "day", example: "My day starts early.", hint: "A whole ___ lasts twenty-four hours.", wrong: ["wake","dream"]}
  ]},
  {title: "My first class", stage: "School and stories", items: [
    {word: "school", example: "I walk to school.", hint: "Children go to ___ to learn in different classrooms.", wrong: ["teacher","classmate"]},
    {word: "teacher", example: "My teacher tells a story.", hint: "An adult who teaches us is a ___.", wrong: ["classmate","playground"]},
    {word: "classmate", example: "I sit by my classmate.", hint: "A child in my class is my ___.", wrong: ["teacher","classroom"]},
    {word: "classroom", example: "Our classroom is bright.", hint: "Our class has lessons in a room called a ___.", wrong: ["teacher","classmate"]},
    {word: "playground", example: "We meet on the playground.", hint: "The swings and slide are in the ___.", wrong: ["teacher","classmate"]}
  ]},
  {title: "In my pencil case", stage: "School and stories", items: [
    {word: "pen", example: "My pen is blue.", hint: "I write in ink with a ___.", wrong: ["eraser","ruler"]},
    {word: "pencil", example: "I lend you my pencil.", hint: "I sharpen the point of my wooden ___.", wrong: ["eraser","ruler"]},
    {word: "eraser", example: "My eraser is pink.", hint: "Rub out the mark with an ___.", wrong: ["pencil","crayon"]},
    {word: "ruler", example: "My ruler is long.", hint: "I measure my book with a ___.", wrong: ["pen","pencil"]},
    {word: "crayon", example: "I pick a red crayon.", hint: "I colour with a stick of wax called a ___.", wrong: ["eraser","ruler"]}
  ]},
  {title: "Art time", stage: "School and stories", items: [
    {word: "paper", example: "We fold the paper.", hint: "I draw on a sheet of ___.", wrong: ["paint","cut"]},
    {word: "paint", example: "I mix the paint.", hint: "Dip your brush in the ___.", wrong: ["paper","cut"]},
    {word: "draw", example: "I draw a ship.", hint: "Use your pencil to ___ a cat.", wrong: ["paper","paint"]},
    {word: "cut", example: "I cut a star out.", hint: "Use scissors to ___ along this line.", wrong: ["paint","stick"]},
    {word: "stick", example: "I stick on two ears.", hint: "Use glue to ___ the tail on.", wrong: ["paper","paint"]}
  ]},
  {title: "Where we learn", stage: "School and stories", items: [
    {word: "desk", example: "My desk has a drawer.", hint: "I sit at my ___ to write.", wrong: ["board","poster"]},
    {word: "board", example: "We look at the board.", hint: "Our teacher writes in chalk on the big ___.", wrong: ["desk","bookcase"]},
    {word: "bookcase", example: "The bookcase is tall.", hint: "Our ___ has five shelves full of books.", wrong: ["board","map"]},
    {word: "poster", example: "I make a poster.", hint: "We put up a ___ to tell everyone about the show.", wrong: ["desk","bookcase"]},
    {word: "map", example: "We follow the map.", hint: "I find our town on a ___ of the country.", wrong: ["board","poster"]}
  ]},
  {title: "Open a story", stage: "School and stories", items: [
    {word: "book", example: "We share a book.", hint: "This ___ has a cover and many pages.", wrong: ["picture","end"]},
    {word: "page", example: "I turn the page.", hint: "Turn to ___ ten of your book.", wrong: ["story","picture"]},
    {word: "story", example: "My story has a dragon.", hint: "Tell me a bedtime ___.", wrong: ["page","end"]},
    {word: "picture", example: "We make a picture.", hint: "I draw a ___ of my dog on one sheet of paper.", wrong: ["page","end"]},
    {word: "end", example: "We get to the end.", hint: "Our tale is over. We write “The ___.”", wrong: ["book","story"]}
  ]},
  {title: "From A to Z", stage: "School and stories", items: [
    {word: "alphabet", example: "We sing the alphabet.", hint: "There are twenty-six letters in the English ___.", wrong: ["letter","number"]},
    {word: "letter", example: "My name starts with this letter.", hint: "B is the second ___ of the alphabet.", wrong: ["word","sentence"]},
    {word: "word", example: "I know that word.", hint: "Cat is a ___ with three letters.", wrong: ["alphabet","number"]},
    {word: "sentence", example: "I finish my sentence.", hint: "A full stop can end a ___.", wrong: ["letter","alphabet"]},
    {word: "number", example: "I write a number.", hint: "Seven is a ___.", wrong: ["letter","word"]}
  ]},
  {title: "My turn to try", stage: "School and stories", items: [
    {word: "listen", example: "Please listen to the rain.", hint: "Use your ears to ___.", wrong: ["point","show"]},
    {word: "look", example: "Look at the rainbow!", hint: "Use your eyes to ___ at the moon.", wrong: ["listen","say"]},
    {word: "point", example: "Can you point to the star?", hint: "Use one finger to ___ at the door.", wrong: ["listen","show"]},
    {word: "say", example: "I say my name.", hint: "What does a duck ___? Quack!", wrong: ["listen","look"]},
    {word: "show", example: "Please show us your kite.", hint: "I can't see it. Can you ___ it to me?", wrong: ["listen","point"]}
  ]},
  {title: "A new lesson", stage: "School and stories", items: [
    {word: "read", example: "Can you read this note?", hint: "I use my eyes to ___ a story.", wrong: ["spell","count"]},
    {word: "write", example: "I write to my friend.", hint: "Use a pen to ___ a note to your friend.", wrong: ["count","read"]},
    {word: "spell", example: "Can you spell fish?", hint: "How do you ___ dog? D, O, G.", wrong: ["learn","count"]},
    {word: "count", example: "We count the shells.", hint: "One, two, three. Let's ___ the ducks.", wrong: ["spell","write"]},
    {word: "learn", example: "We learn a new song.", hint: "I go to school to ___ new things.", wrong: ["write","spell"]}
  ]},
  {title: "A classroom game", stage: "School and stories", items: [
    {word: "open", example: "Open your bag.", hint: "The lid is shut. Please ___ it.", wrong: ["close","put"]},
    {word: "close", example: "Please close the gate.", hint: "I want the door shut. Can you ___ it?", wrong: ["open","give"]},
    {word: "find", example: "Can you find my shoe?", hint: "My toy is lost. Help me ___ it.", wrong: ["close","give"]},
    {word: "give", example: "Give me a big smile.", hint: "Please ___ me a hug.", wrong: ["find","put"]},
    {word: "put", example: "Put your hat here.", hint: "Please ___ the cup down on the table.", wrong: ["find","open"]}
  ]},
  {title: "Asking for clues", stage: "School and stories", items: [
    {word: "ask", example: "May I ask you something?", hint: "If you need help, ___ for it.", wrong: ["question","correct"]},
    {word: "answer", example: "I know the answer.", hint: "What is two plus one? The ___ is three.", wrong: ["correct","again"]},
    {word: "question", example: "That is a good question.", hint: "I want to ask you a ___ about that frog.", wrong: ["answer","again"]},
    {word: "correct", example: "Your guess is correct.", hint: "Two and two make four. That is ___.", wrong: ["question","answer"]},
    {word: "again", example: "Let's do it again!", hint: "I missed that. Please say it ___.", wrong: ["answer","question"]}
  ]},
  {title: "A screen and a song", stage: "School and stories", items: [
    {word: "computer", example: "Our computer is on.", hint: "My desktop ___ has a keyboard and a mouse.", wrong: ["phone","radio"]},
    {word: "keyboard", example: "I tap the keyboard.", hint: "The space bar is on my ___.", wrong: ["mouse","radio"]},
    {word: "mouse", example: "I move the mouse.", hint: "I click with a ___ beside my computer.", wrong: ["keyboard","phone"]},
    {word: "phone", example: "My phone rings.", hint: "My ___ rings. I pick it up to talk to Dad.", wrong: ["keyboard","mouse"]},
    {word: "radio", example: "I turn up the radio.", hint: "We tune in to a music station on the ___.", wrong: ["keyboard","mouse"]}
  ]},
  {title: "My pet", stage: "Animals and nature", items: [
    {word: "cat", example: "The cat curls up.", hint: "My ___ purrs and says meow.", wrong: ["dog","fish"]},
    {word: "dog", example: "My dog runs ahead.", hint: "The ___ barks at the gate.", wrong: ["cat","tail"]},
    {word: "fish", example: "A fish swims past.", hint: "My pet ___ has fins and lives in water.", wrong: ["cat","tail"]},
    {word: "pet", example: "I feed my pet.", hint: "A cat or a dog at home can be a ___.", wrong: ["fish","tail"]},
    {word: "tail", example: "A tail sticks out.", hint: "My puppy wags its ___.", wrong: ["dog","fish"]}
  ]},
  {title: "On the farm", stage: "Animals and nature", items: [
    {word: "cow", example: "The cow eats grass.", hint: "I hear a ___ say moo.", wrong: ["horse","duck"]},
    {word: "horse", example: "I brush the horse.", hint: "I ride a pony. It is a small ___.", wrong: ["sheep","donkey"]},
    {word: "sheep", example: "The sheep stay together.", hint: "The farmer gets wool from the ___.", wrong: ["duck","cow"]},
    {word: "duck", example: "The duck dives.", hint: "I hear a ___ go quack.", wrong: ["donkey","horse"]},
    {word: "donkey", example: "A donkey pulls a cart.", hint: "This long-eared ___ says hee-haw.", wrong: ["cow","sheep"]}
  ]},
  {title: "Little neighbours", stage: "Animals and nature", items: [
    {word: "bird", example: "A bird sings outside.", hint: "A robin is a little ___.", wrong: ["frog","spider"]},
    {word: "frog", example: "The frog leaps away.", hint: "A tadpole grows into a ___.", wrong: ["bee","lizard"]},
    {word: "bee", example: "A bee lands nearby.", hint: "A ___ makes honey.", wrong: ["spider","bird"]},
    {word: "spider", example: "A spider hides here.", hint: "An eight-legged ___ spins a web.", wrong: ["lizard","frog"]},
    {word: "lizard", example: "The lizard sits still.", hint: "A little ___ has scales and four short legs.", wrong: ["bird","bee"]}
  ]},
  {title: "At the zoo", stage: "Animals and nature", items: [
    {word: "zoo", example: "We visit the zoo.", hint: "We buy tickets to see wild animals at the ___.", wrong: ["elephant","zebra"]},
    {word: "elephant", example: "The elephant sprays water.", hint: "The ___ has a very long trunk.", wrong: ["giraffe","monkey"]},
    {word: "giraffe", example: "A giraffe reaches up.", hint: "The tall ___ has a long neck and spots.", wrong: ["zebra","zoo"]},
    {word: "zebra", example: "A zebra runs past.", hint: "This ___ looks like a horse with black and white stripes.", wrong: ["monkey","elephant"]},
    {word: "monkey", example: "A monkey climbs up.", hint: "The ___ peels a banana with its hands.", wrong: ["zoo","giraffe"]}
  ]},
  {title: "Wild friends", stage: "Animals and nature", items: [
    {word: "tiger", example: "The tiger rests.", hint: "The big orange cat with black stripes is a ___.", wrong: ["snake","deer"]},
    {word: "snake", example: "I see a long snake.", hint: "A ___ hisses and has no legs.", wrong: ["crocodile","bear"]},
    {word: "crocodile", example: "The crocodile swims away.", hint: "This green ___ has sharp teeth and a long tail.", wrong: ["deer","tiger"]},
    {word: "deer", example: "A deer walks by.", hint: "Look at the antlers on that ___!", wrong: ["bear","snake"]},
    {word: "bear", example: "The bear eats berries.", hint: "My teddy looks like a brown ___.", wrong: ["tiger","crocodile"]}
  ]},
  {title: "At the beach", stage: "Animals and nature", items: [
    {word: "sand", example: "The sand feels warm.", hint: "I build a castle from wet ___.", wrong: ["shell","seal"]},
    {word: "shell", example: "We find a pink shell.", hint: "A snail carries its own ___.", wrong: ["crab","jellyfish"]},
    {word: "crab", example: "A crab hides in a hole.", hint: "The ___ walks sideways on the beach.", wrong: ["seal","sand"]},
    {word: "seal", example: "The seal slides in.", hint: "The ___ claps its flippers on the ice.", wrong: ["jellyfish","shell"]},
    {word: "jellyfish", example: "A jellyfish floats by.", hint: "This ___ looks like a soft bell with long arms.", wrong: ["sand","crab"]}
  ]},
  {title: "A garden begins", stage: "Animals and nature", items: [
    {word: "seed", example: "I plant a seed.", hint: "Inside my peach is a stone with a ___ in it.", wrong: ["sprout","flower"]},
    {word: "sprout", example: "A sprout reaches up.", hint: "A tiny new green shoot is a ___.", wrong: ["leaf","tree"]},
    {word: "leaf", example: "A leaf falls on me.", hint: "A caterpillar eats a green ___ from a branch.", wrong: ["flower","seed"]},
    {word: "flower", example: "The flower opens.", hint: "I smell a pink ___ with five petals.", wrong: ["tree","sprout"]},
    {word: "tree", example: "A tree shades us.", hint: "A tall ___ has a trunk and branches.", wrong: ["seed","leaf"]}
  ]},
  {title: "By the water", stage: "Animals and nature", items: [
    {word: "pond", example: "Ducks live on the pond.", hint: "Our little ___ is like a lake in the garden.", wrong: ["stream","mountain"]},
    {word: "stream", example: "I jump across the stream.", hint: "A little ___ flows like a tiny river.", wrong: ["bridge","field"]},
    {word: "bridge", example: "Our bridge is made of wood.", hint: "We cross the river on a ___.", wrong: ["mountain","pond"]},
    {word: "mountain", example: "Clouds hide the mountain.", hint: "Snow covers the top of the high ___.", wrong: ["field","stream"]},
    {word: "field", example: "We run across a field.", hint: "The farmer grows wheat in a ___.", wrong: ["pond","bridge"]}
  ]},
  {title: "Look at the sky", stage: "Animals and nature", items: [
    {word: "sunny", example: "Today is sunny.", hint: "The sun is bright. It is a ___ day.", wrong: ["rainy","wind"]},
    {word: "rainy", example: "I like rainy days.", hint: "Raindrops splash on this ___ morning.", wrong: ["snowy","moon"]},
    {word: "snowy", example: "Our garden looks snowy.", hint: "We make a snowman on a ___ day.", wrong: ["wind","sunny"]},
    {word: "wind", example: "I hear the wind.", hint: "The ___ blows my kite high.", wrong: ["moon","rainy"]},
    {word: "moon", example: "The moon looks round.", hint: "Tonight I see a silver ___ in the dark sky.", wrong: ["sunny","snowy"]}
  ]},
  {title: "A walk outside", stage: "Animals and nature", items: [
    {word: "garden", example: "I water the garden.", hint: "We grow beans in our vegetable ___ at home.", wrong: ["beach","sea"]},
    {word: "park", example: "We play in the park.", hint: "Our town has a big ___ with swings and paths.", wrong: ["sea","sun"]},
    {word: "beach", example: "We walk along the beach.", hint: "Waves wash up on the sandy ___.", wrong: ["garden","sun"]},
    {word: "sea", example: "The sea is calm.", hint: "We sail far from land on the salty ___.", wrong: ["park","garden"]},
    {word: "sun", example: "The sun feels warm.", hint: "The ___ lights up the sky by day.", wrong: ["beach","park"]}
  ]},
  {title: "Move with me now", stage: "Play and travel", items: [
    {word: "clap", example: "We clap to the beat.", hint: "Bring your hands together to ___.", wrong: ["jump","walk"]},
    {word: "jump", example: "I jump like a rabbit.", hint: "Bend your knees and ___ high like a frog.", wrong: ["clap","stand"]},
    {word: "sit", example: "We sit in a circle.", hint: "Please ___ down on this chair.", wrong: ["clap","jump"]},
    {word: "stand", example: "Can you stand still?", hint: "Get up from your chair and ___ tall.", wrong: ["sit","walk"]},
    {word: "walk", example: "We walk to the shops.", hint: "No running. Please ___ slowly.", wrong: ["jump","stand"]}
  ]},
  {title: "Follow the ball", stage: "Play and travel", items: [
    {word: "ball", example: "The ball rolls away.", hint: "I kick a round ___ into the net.", wrong: ["throw","catch"]},
    {word: "throw", example: "I throw the beanbag.", hint: "Use your arm to ___ it to me.", wrong: ["ball","kick"]},
    {word: "catch", example: "Can you catch it?", hint: "Hold both hands out to ___ the ball coming towards you.", wrong: ["throw","kick"]},
    {word: "kick", example: "I kick a stone.", hint: "Use your foot to ___ the ball into the net.", wrong: ["throw","catch"]},
    {word: "bounce", example: "I bounce it twice.", hint: "Drop the rubber ball and watch it ___ back up.", wrong: ["throw","catch"]}
  ]},
  {title: "In the toy basket", stage: "Play and travel", items: [
    {word: "teddy", example: "My teddy has a bow.", hint: "My soft toy bear is a ___.", wrong: ["robot","kite"]},
    {word: "doll", example: "I dress my doll.", hint: "My toy baby is a ___.", wrong: ["kite","balloon"]},
    {word: "robot", example: "The robot can dance.", hint: "My metal ___ walks when I press a button.", wrong: ["teddy","balloon"]},
    {word: "kite", example: "Our kite flies high.", hint: "I hold the string of my ___ in the wind.", wrong: ["doll","robot"]},
    {word: "balloon", example: "My balloon is purple.", hint: "I blow up a ___ for the party.", wrong: ["teddy","robot"]}
  ]},
  {title: "Fun in the sand", stage: "Play and travel", items: [
    {word: "bucket", example: "I carry a bucket.", hint: "I fill my ___ with sand and tip it out to make a tower.", wrong: ["rope","game"]},
    {word: "rope", example: "We pull the rope.", hint: "I tie a knot in this thick ___.", wrong: ["cube","game"]},
    {word: "cube", example: "A cube has six faces.", hint: "An ice ___ looks like a little box.", wrong: ["rope","bucket"]},
    {word: "toy", example: "Our toy train stops.", hint: "Something made to play with is a ___.", wrong: ["bucket","cube"]},
    {word: "game", example: "This game is fun.", hint: "We take turns in a board ___.", wrong: ["bucket","rope"]}
  ]},
  {title: "On the way", stage: "Play and travel", items: [
    {word: "gate", example: "The garden gate swings.", hint: "I open the ___ in the fence.", wrong: ["road","bench"]},
    {word: "road", example: "A road goes over the hill.", hint: "Cars drive on the ___.", wrong: ["bench","shop"]},
    {word: "bench", example: "We share a bench.", hint: "A long seat in the park is a ___.", wrong: ["gate","shop"]},
    {word: "fence", example: "Our fence is white.", hint: "We put a ___ all around the garden.", wrong: ["road","bench"]},
    {word: "shop", example: "I go to the shop.", hint: "I buy a new book at the ___.", wrong: ["bench","fence"]}
  ]},
  {title: "Across the water", stage: "Play and travel", items: [
    {word: "boat", example: "A little boat rocks.", hint: "We use two oars to row our ___.", wrong: ["swim","fishing"]},
    {word: "sailor", example: "The sailor waves to us.", hint: "A person who works on a ship is a ___.", wrong: ["swim","island"]},
    {word: "swim", example: "I swim with my dad.", hint: "I use my arms and legs to ___ in the pool.", wrong: ["sailor","island"]},
    {word: "fishing", example: "We go fishing on Sunday.", hint: "We take a rod and a hook to go ___.", wrong: ["boat","sailor"]},
    {word: "island", example: "We visit a tiny island.", hint: "An ___ has water all around it.", wrong: ["sailor","fishing"]}
  ]},
  {title: "On wheels", stage: "Play and travel", items: [
    {word: "car", example: "Our car is red.", hint: "Our family ___ has four doors and five seats.", wrong: ["bike","train"]},
    {word: "bus", example: "A big bus stops.", hint: "We wait at the ___ stop with our class.", wrong: ["bike","truck"]},
    {word: "bike", example: "I ride my bike.", hint: "I push the pedals on my ___.", wrong: ["car","train"]},
    {word: "train", example: "The train comes in.", hint: "We travel on rails by ___.", wrong: ["bus","bike"]},
    {word: "truck", example: "The truck turns slowly.", hint: "We carry heavy rocks in a big dump ___.", wrong: ["bike","train"]}
  ]},
  {title: "Going places", stage: "Play and travel", items: [
    {word: "plane", example: "Our plane takes off.", hint: "We fly above the clouds in a ___ with wings.", wrong: ["helicopter","ride"]},
    {word: "helicopter", example: "I hear a helicopter.", hint: "The blades on top of a ___ spin round and round.", wrong: ["motorbike","drive"]},
    {word: "motorbike", example: "My aunt has a motorbike.", hint: "I see a bike with an engine. It is a ___.", wrong: ["plane","drive"]},
    {word: "ride", example: "Can you ride a pony?", hint: "I wear a helmet to ___ my bike.", wrong: ["plane","helicopter"]},
    {word: "drive", example: "My uncle can drive.", hint: "I use a steering wheel to ___ a car.", wrong: ["helicopter","motorbike"]}
  ]},
  {title: "At the sports club", stage: "Play and travel", items: [
    {word: "tennis", example: "We play tennis outside.", hint: "Hit the little yellow ball over the net in ___.", wrong: ["football","baseball"]},
    {word: "basketball", example: "I like basketball.", hint: "We shoot a ball through a high hoop in ___.", wrong: ["baseball","hockey"]},
    {word: "football", example: "We watch football together.", hint: "We score with our feet in ___.", wrong: ["tennis","basketball"]},
    {word: "baseball", example: "My cousin plays baseball.", hint: "I hit a ball with a bat and run to first base in ___.", wrong: ["hockey","football"]},
    {word: "hockey", example: "Our team plays hockey.", hint: "We hit a puck on ice with sticks in ___.", wrong: ["basketball","baseball"]}
  ]},
  {title: "Music time", stage: "Play and travel", items: [
    {word: "music", example: "We hear soft music.", hint: "A band makes ___ with instruments.", wrong: ["piano","guitar"]},
    {word: "piano", example: "I play the piano.", hint: "My ___ has black and white keys.", wrong: ["guitar","song"]},
    {word: "guitar", example: "Her guitar is brown.", hint: "I play six strings on my ___.", wrong: ["piano","sing"]},
    {word: "sing", example: "I sing in the bath.", hint: "We use our voices to ___ a tune.", wrong: ["piano","guitar"]},
    {word: "song", example: "I know a funny song.", hint: "We learn all the words to a new ___.", wrong: ["piano","guitar"]}
  ]},
  {title: "A show for friends", stage: "Play and travel", items: [
    {word: "dance", example: "I dance with a friend.", hint: "I move my feet to the music when I ___.", wrong: ["camera","photo"]},
    {word: "act", example: "We act like frogs.", hint: "In our play, I ___ the part of a king.", wrong: ["photo","smile"]},
    {word: "camera", example: "My camera has a strap.", hint: "I take photos with my ___.", wrong: ["act","smile"]},
    {word: "photo", example: "This photo is old.", hint: "I smile for a family ___.", wrong: ["dance","act"]},
    {word: "smile", example: "I smile at you.", hint: "The corners of my mouth go up when I ___.", wrong: ["camera","photo"]}
  ]},
  {title: "Go and stop", stage: "Play and travel", items: [
    {word: "start", example: "We start a race.", hint: "Ready, set, go! Time to ___.", wrong: ["hold","turn"]},
    {word: "stop", example: "I stop at the gate.", hint: "At a red light, we must ___.", wrong: ["start","turn"]},
    {word: "run", example: "I run after my dog.", hint: "I move my legs fast to ___ a race.", wrong: ["hold","stop"]},
    {word: "hold", example: "I hold the flag.", hint: "Please ___ my hand as we cross.", wrong: ["turn","stop"]},
    {word: "turn", example: "We turn at the tree.", hint: "Go round the corner. ___ left.", wrong: ["hold","start"]}
  ]},
  {title: "Five bright colours", stage: "Colours and numbers", items: [
    {word: "red", example: "My boots are red.", hint: "A ripe strawberry is ___.", wrong: ["blue","green"]},
    {word: "blue", example: "The boat is blue.", hint: "A clear sky looks ___.", wrong: ["yellow","silver"]},
    {word: "green", example: "My lunch bag is green.", hint: "Mix blue and yellow paint to make ___.", wrong: ["red","silver"]},
    {word: "yellow", example: "Her jacket is yellow.", hint: "A ripe lemon is ___.", wrong: ["silver","green"]},
    {word: "silver", example: "The spoon is silver.", hint: "My ring is the colour of a shiny ___ coin.", wrong: ["green","yellow"]}
  ]},
  {title: "Mix the paints", stage: "Colours and numbers", items: [
    {word: "black", example: "I paint a black cat.", hint: "Coal is ___.", wrong: ["white","purple"]},
    {word: "white", example: "Our boat has a white sail.", hint: "Fresh snow is ___.", wrong: ["brown","pink"]},
    {word: "brown", example: "My bear is brown.", hint: "Milk chocolate is usually ___.", wrong: ["purple","black"]},
    {word: "purple", example: "I choose a purple pen.", hint: "Mix red and blue to make ___.", wrong: ["pink","white"]},
    {word: "pink", example: "I wear pink socks.", hint: "Mix red and white to make ___.", wrong: ["black","brown"]}
  ]},
  {title: "Look at the shapes", stage: "Colours and numbers", items: [
    {word: "circle", example: "We make a circle.", hint: "A ring is shaped like a ___.", wrong: ["triangle","star"]},
    {word: "triangle", example: "I fold a triangle.", hint: "A ___ has three sides.", wrong: ["circle","square"]},
    {word: "square", example: "My square has four corners.", hint: "A ___ has four equal sides and four right angles.", wrong: ["triangle","heart"]},
    {word: "star", example: "A star shines above us.", hint: "I draw a ___ with five points.", wrong: ["heart","square"]},
    {word: "heart", example: "I cut out a paper heart.", hint: "I feel my ___ beating in my chest.", wrong: ["triangle","square"]}
  ]},
  {title: "My first count", stage: "Colours and numbers", items: [
    {word: "one", example: "I have one shell.", hint: "A bird has ___ beak.", wrong: ["two","four"]},
    {word: "two", example: "I see two rabbits.", hint: "I have ___ hands.", wrong: ["three","five"]},
    {word: "three", example: "We share three pears.", hint: "A triangle has ___ sides.", wrong: ["four","one"]},
    {word: "four", example: "I draw four cars.", hint: "A cat has ___ legs.", wrong: ["five","two"]},
    {word: "five", example: "We need five cups.", hint: "I have ___ fingers on one hand.", wrong: ["two","three"]}
  ]},
  {title: "Counting to ten", stage: "Colours and numbers", items: [
    {word: "six", example: "I pack six eggs.", hint: "Five and one make ___.", wrong: ["seven","nine"]},
    {word: "seven", example: "I see seven kites.", hint: "There are ___ days in a week.", wrong: ["eight","ten"]},
    {word: "eight", example: "We pick eight apples.", hint: "A spider has ___ legs.", wrong: ["nine","six"]},
    {word: "nine", example: "I count nine stars.", hint: "Ten take away one is ___.", wrong: ["seven","eight"]},
    {word: "ten", example: "We have ten plates.", hint: "I have ___ fingers on both hands together.", wrong: ["six","eight"]}
  ]},
  {title: "Past ten", stage: "Colours and numbers", items: [
    {word: "eleven", example: "The bus leaves at eleven.", hint: "One more than ten is ___.", wrong: ["twelve","fourteen"]},
    {word: "twelve", example: "I see twelve birds.", hint: "A year has ___ months.", wrong: ["thirteen","fifteen"]},
    {word: "thirteen", example: "We make thirteen cakes.", hint: "Ten and three make ___.", wrong: ["fourteen","eleven"]},
    {word: "fourteen", example: "There are fourteen flags.", hint: "Two weeks have ___ days.", wrong: ["fifteen","twelve"]},
    {word: "fifteen", example: "We plant fifteen seeds.", hint: "Ten and five make ___.", wrong: ["eleven","thirteen"]}
  ]},
  {title: "All the way to twenty", stage: "Colours and numbers", items: [
    {word: "sixteen", example: "I count sixteen blocks.", hint: "Ten and six make ___.", wrong: ["seventeen","nineteen"]},
    {word: "seventeen", example: "We need seventeen chairs.", hint: "Ten and seven make ___.", wrong: ["eighteen","twenty"]},
    {word: "eighteen", example: "She has eighteen beads.", hint: "Ten and eight make ___.", wrong: ["nineteen","sixteen"]},
    {word: "nineteen", example: "I see nineteen ducks.", hint: "One less than twenty is ___.", wrong: ["seventeen","eighteen"]},
    {word: "twenty", example: "We pick twenty flowers.", hint: "Ten and ten make ___.", wrong: ["sixteen","eighteen"]}
  ]},
  {title: "Sizes in a story", stage: "Colours and numbers", items: [
    {word: "big", example: "We see a big ship.", hint: "Our giant is huge. He is very ___.", wrong: ["small","short"]},
    {word: "small", example: "I find a small ring.", hint: "An ant is very ___.", wrong: ["big","long"]},
    {word: "long", example: "My dog has a long tail.", hint: "A snake can be three metres ___.", wrong: ["short","round"]},
    {word: "short", example: "My hair is short.", hint: "The string is too ___ to reach the top.", wrong: ["long","round"]},
    {word: "round", example: "My plate is round.", hint: "A wheel is ___ like a circle.", wrong: ["small","short"]}
  ]},
  {title: "Compare the toys", stage: "Colours and numbers", items: [
    {word: "new", example: "I get a new drum.", hint: "I just bought it. It is brand ___.", wrong: ["old","fast"]},
    {word: "old", example: "This train is old.", hint: "How ___ are you?", wrong: ["new","slow"]},
    {word: "young", example: "The lamb is young.", hint: "A little lamb is a ___ sheep.", wrong: ["fast","slow"]},
    {word: "fast", example: "My toy car is fast.", hint: "The toy plane moves as ___ as lightning.", wrong: ["slow","young"]},
    {word: "slow", example: "The toy turtle is slow.", hint: "It moves as ___ as a snail.", wrong: ["new","fast"]}
  ]},
  {title: "Finding the ball", stage: "Colours and numbers", items: [
    {word: "in", example: "I hide in the tent.", hint: "We swim ___ the pool.", wrong: ["between","on"]},
    {word: "on", example: "A book is on my desk.", hint: "I put the lid ___ top of the pot.", wrong: ["between","beside"]},
    {word: "under", example: "We sit under a tree.", hint: "I hide below the bed. I am ___ it.", wrong: ["on","between"]},
    {word: "between", example: "I sit between two friends.", hint: "Two comes ___ one and three.", wrong: ["under","beside"]},
    {word: "beside", example: "My bike is beside the gate.", hint: "Side by side, you sit ___ me.", wrong: ["on","between"]}
  ]},
  {title: "Which way?", stage: "Colours and numbers", items: [
    {word: "left", example: "The bus turns left.", hint: "The opposite of right is ___.", wrong: ["up","down"]},
    {word: "right", example: "The shop is on the right.", hint: "Read English from left to ___.", wrong: ["around","down"]},
    {word: "up", example: "The bird flies up.", hint: "A balloon rises ___ into the sky.", wrong: ["right","left"]},
    {word: "down", example: "We walk down the hill.", hint: "Rain falls ___ from the clouds.", wrong: ["right","around"]},
    {word: "around", example: "We run around the pond.", hint: "The wheels go round and ___.", wrong: ["up","right"]}
  ]},
  {title: "A hiding game", stage: "Colours and numbers", items: [
    {word: "here", example: "Come here for a hug.", hint: "I am standing right ___ by you.", wrong: ["behind","next to"]},
    {word: "behind", example: "I hide behind the sofa.", hint: "I can't see my bag. It is ___ my back.", wrong: ["here","outside"]},
    {word: "next to", example: "We live next to a park.", hint: "My chair is right beside yours. It is ___ yours.", wrong: ["inside","outside"]},
    {word: "inside", example: "The kitten stays inside.", hint: "Open the box to see what is hidden ___.", wrong: ["behind","next to"]},
    {word: "outside", example: "We eat outside today.", hint: "We leave the house and go ___ to play.", wrong: ["next to","behind"]}
  ]},
  {title: "Ask a friend", stage: "Talking together", items: [
    {word: "what", example: "What is your name?", hint: "___ colour is the kite?", wrong: ["who","whose"]},
    {word: "where", example: "Where is my bag?", hint: "___ do you live? Near the sea.", wrong: ["who","whose"]},
    {word: "who", example: "Who can help me?", hint: "___ is that boy? My brother.", wrong: ["where","whose"]},
    {word: "whose", example: "Whose coat is this?", hint: "___ shoes are these? They are mine.", wrong: ["where","how"]},
    {word: "how", example: "How are you today?", hint: "___ do you get to school? By bus.", wrong: ["who","whose"]}
  ]},
  {title: "Meet my family", stage: "Talking together", items: [
    {word: "mother", example: "My mother likes music.", hint: "My mum is my ___.", wrong: ["father","grandfather"]},
    {word: "father", example: "My father paints boats.", hint: "My dad is my ___.", wrong: ["grandmother","child"]},
    {word: "grandmother", example: "My grandmother plays cards.", hint: "I call my grandma my ___.", wrong: ["grandfather","mother"]},
    {word: "grandfather", example: "My grandfather likes tea.", hint: "My grandpa is my ___.", wrong: ["child","father"]},
    {word: "child", example: "A child rings the bell.", hint: "A boy or a girl is a ___.", wrong: ["mother","grandmother"]}
  ]},
  {title: "See and hear", stage: "Talking together", items: [
    {word: "face", example: "I wash my face.", hint: "My eyes and nose are on my ___.", wrong: ["see","hear"]},
    {word: "leg", example: "I lift one leg.", hint: "My knee is part of my ___.", wrong: ["face","hear"]},
    {word: "body", example: "I stretch my body.", hint: "From head to toe, this is my whole ___.", wrong: ["see","hear"]},
    {word: "see", example: "I see a rainbow.", hint: "I use my eyes to ___.", wrong: ["hear","leg"]},
    {word: "hear", example: "Can you hear that?", hint: "I use my ears to ___.", wrong: ["body","see"]}
  ]},
  {title: "Things to do", stage: "Talking together", items: [
    {word: "come", example: "Come and meet my dog.", hint: "Please ___ here to me.", wrong: ["make","play"]},
    {word: "go", example: "We go by bus.", hint: "Ready, steady, ___!", wrong: ["make","live"]},
    {word: "make", example: "Let's make a cake.", hint: "We use snow to ___ a snowman.", wrong: ["go","live"]},
    {word: "play", example: "We play after school.", hint: "Would you like to ___ hide and seek?", wrong: ["come","live"]},
    {word: "live", example: "I live near a lake.", hint: "Where do you ___? My home is in town.", wrong: ["make","play"]}
  ]},
  {title: "Telling a story", stage: "Talking together", items: [
    {word: "talk", example: "We talk on the bus.", hint: "We sit down for a little ___ with our teacher.", wrong: ["tell","know"]},
    {word: "tell", example: "I tell my dad a joke.", hint: "Can you ___ me a story?", wrong: ["know","try"]},
    {word: "know", example: "I know that tune.", hint: "I ___ the answer by heart.", wrong: ["talk","tell"]},
    {word: "understand", example: "I understand the rules.", hint: "Now I ___ what your words mean.", wrong: ["talk","try"]},
    {word: "try", example: "I try a new game.", hint: "Have another ___ if you miss.", wrong: ["know","understand"]}
  ]},
  {title: "A little message", stage: "Talking together", items: [
    {word: "I", example: "I can hop.", hint: "___ am six years old.", wrong: ["me","we"]},
    {word: "me", example: "Please wait for me.", hint: "You can give it to ___.", wrong: ["my","we"]},
    {word: "my", example: "Here is my cat.", hint: "This is ___ name on the card.", wrong: ["mine","me"]},
    {word: "mine", example: "That bike is mine.", hint: "It belongs to me. It is ___.", wrong: ["my","I"]},
    {word: "we", example: "We share a desk.", hint: "You and I are a team. ___ work together.", wrong: ["me","my"]}
  ]},
  {title: "You and me", stage: "Talking together", items: [
    {word: "you", example: "Can you help?", hint: "This is for ___, my friend.", wrong: ["yours","ours"]},
    {word: "your", example: "Is this your kite?", hint: "What is ___ name? Please tell me who you are.", wrong: ["ours","yours"]},
    {word: "yours", example: "The red bag is yours.", hint: "It belongs to you. It is ___.", wrong: ["our","your"]},
    {word: "our", example: "This is our home.", hint: "We share this room. It is ___ room.", wrong: ["you","yours"]},
    {word: "ours", example: "That garden is ours.", hint: "It belongs to us. It is ___.", wrong: ["your","our"]}
  ]},
  {title: "A boy and a girl", stage: "Talking together", items: [
    {word: "he", example: "I think he can swim.", hint: "My brother is six. ___ likes trains.", wrong: ["it","they"]},
    {word: "she", example: "I think she likes cats.", hint: "My sister is five. ___ loves dogs.", wrong: ["it","them"]},
    {word: "it", example: "I put it away.", hint: "My ball is new. ___ is blue.", wrong: ["they","them"]},
    {word: "they", example: "I think they are ready.", hint: "The boats are new. ___ have red sails.", wrong: ["it","them"]},
    {word: "them", example: "I can help them.", hint: "Here are two gifts. Take ___ both.", wrong: ["he","she"]}
  ]},
  {title: "Whose things?", stage: "Talking together", items: [
    {word: "his", example: "That is his hat.", hint: "The boy owns the hat. It belongs to him. It is ___.", wrong: ["its","theirs"]},
    {word: "her", example: "I like her song.", hint: "The girl puts ___ own shoes on.", wrong: ["his","theirs"]},
    {word: "its", example: "The bird opens its wings.", hint: "The car has lost one of ___ wheels.", wrong: ["their","theirs"]},
    {word: "their", example: "I see their house.", hint: "The twins put on ___ own coats.", wrong: ["its","theirs"]},
    {word: "theirs", example: "These bags are theirs.", hint: "The hats belong to the boys. They are ___.", wrong: ["her","its"]}
  ]},
  {title: "Near and far", stage: "Talking together", items: [
    {word: "this", example: "This is a drum.", hint: "___ is my book right here in my hand.", wrong: ["these","those"]},
    {word: "that", example: "That is a boat.", hint: "See the tree far away? ___ is our tree.", wrong: ["those","these"]},
    {word: "these", example: "These are my boots.", hint: "___ are the two keys right here in my hand.", wrong: ["this","that"]},
    {word: "those", example: "Those are big birds.", hint: "Look far away. ___ are the hills by the sea.", wrong: ["this","that"]},
    {word: "there", example: "My hat is over there.", hint: "___ is a bird in the tree. Can you see it?", wrong: ["these","those"]}
  ]},
  {title: "Little joining words", stage: "Talking together", items: [
    {word: "and", example: "I like peas and beans.", hint: "One ___ one make two.", wrong: ["with","to"]},
    {word: "but", example: "It is small but strong.", hint: "I like milk, ___ I do not like tea.", wrong: ["with","from"]},
    {word: "with", example: "We play with clay.", hint: "I cut the paper ___ scissors.", wrong: ["from","to"]},
    {word: "from", example: "I come from a small town.", hint: "We count ___ one to ten.", wrong: ["but","with"]},
    {word: "to", example: "We walk to school.", hint: "I want ___ read a book.", wrong: ["but","with"]}
  ]},
  {title: "A small surprise", stage: "Talking together", items: [
    {word: "a", example: "I see a duck.", hint: "I have ___ little cat.", wrong: ["an","many"]},
    {word: "an", example: "I eat an egg.", hint: "May I have ___ apple?", wrong: ["a","many"]},
    {word: "the", example: "I shut the door.", hint: "There is just one moon. Look at ___ moon!", wrong: ["an","many"]},
    {word: "some", example: "May I have some milk?", hint: "Please give me ___ more juice.", wrong: ["a","an"]},
    {word: "many", example: "I have many toys.", hint: "How ___ apples do we need?", wrong: ["an","the"]}
  ]},
  {title: "At the cafe", stage: "Talking together", items: [
    {word: "would like", example: "I would like some soup.", hint: "I ___ a cup of tea, please.", wrong: ["fruit","fries"]},
    {word: "fruit", example: "I pack some fruit.", hint: "An apple is a kind of ___.", wrong: ["fries","pie"]},
    {word: "meat", example: "We have meat for dinner.", hint: "Beef is a kind of ___.", wrong: ["would like","fries"]},
    {word: "fries", example: "I share my fries.", hint: "We cut potatoes into sticks to make ___.", wrong: ["meat","fruit"]},
    {word: "pie", example: "Our pie smells good.", hint: "I bake apples under a pastry lid to make a ___.", wrong: ["meat","fries"]}
  ]},
  {title: "Can we do it?", stage: "Talking together", items: [
    {word: "can", example: "I can skate.", hint: "A bird ___ fly, but a fish cannot.", wrong: ["have","not"]},
    {word: "have", example: "We have a tent.", hint: "I ___ got a red kite.", wrong: ["be","not"]},
    {word: "do", example: "I do my homework.", hint: "What ___ you like best?", wrong: ["be","not"]},
    {word: "be", example: "Please be kind.", hint: "I want to ___ a teacher.", wrong: ["can","do"]},
    {word: "not", example: "It is not far.", hint: "I am ___ a bird. I have no wings.", wrong: ["be","can"]}
  ]},
  {title: "Time for a change", stage: "Talking together", items: [
    {word: "now", example: "Let's leave now.", hint: "It is time to go right ___.", wrong: ["year","how old"]},
    {word: "then", example: "I wash and then dry.", hint: "First we eat. ___ we play.", wrong: ["watch","how old"]},
    {word: "year", example: "We moved last year.", hint: "Twelve months make one ___.", wrong: ["now","then"]},
    {word: "watch", example: "I watch the clouds.", hint: "I wear a ___ on my wrist.", wrong: ["now","year"]},
    {word: "how old", example: "How old is your dog?", hint: "___ are you? I am six.", wrong: ["year","watch"]}
  ]},
  {title: "In the school hall", stage: "Talking together", items: [
    {word: "class", example: "Our class starts soon.", hint: "The children who learn together are a ___.", wrong: ["English","example"]},
    {word: "lesson", example: "I like this lesson.", hint: "We learn to swim in a swimming ___.", wrong: ["line","example"]},
    {word: "English", example: "We speak English.", hint: "Hello is a word in ___.", wrong: ["line","example"]},
    {word: "line", example: "We form a line.", hint: "Use a ruler to draw a straight ___.", wrong: ["lesson","example"]},
    {word: "example", example: "Here is an example.", hint: "A duck is an ___ of a bird.", wrong: ["lesson","line"]}
  ]},
  {title: "Follow my directions", stage: "Talking together", items: [
    {word: "pick up", example: "Please pick up your socks.", hint: "Bend down and ___ the coin from the floor.", wrong: ["add","complete"]},
    {word: "look at", example: "Look at that big cloud!", hint: "Use your eyes to ___ this picture.", wrong: ["pick up","cross"]},
    {word: "add", example: "We add two more.", hint: "What do you get when you ___ two and three?", wrong: ["look at","cross"]},
    {word: "cross", example: "I cross the street.", hint: "Two lines make a ___ like the letter X.", wrong: ["pick up","look at"]},
    {word: "complete", example: "Please complete the puzzle.", hint: "Write the last word to ___ the sentence.", wrong: ["look at","cross"]}
  ]},
  {title: "Another room", stage: "Talking together", items: [
    {word: "table", example: "I set the table.", hint: "We sit down to eat at the ___.", wrong: ["armchair","apartment"]},
    {word: "armchair", example: "Grandpa likes his armchair.", hint: "A soft seat with arms for one person is an ___.", wrong: ["hall","dining room"]},
    {word: "hall", example: "My bike is in the hall.", hint: "We walk down the ___ to reach our rooms.", wrong: ["table","armchair"]},
    {word: "dining room", example: "We talk in the dining room.", hint: "We eat meals in the ___.", wrong: ["armchair","apartment"]},
    {word: "apartment", example: "Our apartment has a balcony.", hint: "We live in an ___ on the tenth floor.", wrong: ["armchair","dining room"]}
  ]},
  {title: "At the clothes shop", stage: "Talking together", items: [
    {word: "clothes", example: "I fold my clothes.", hint: "Hats and coats are kinds of ___.", wrong: ["T-shirt","handbag"]},
    {word: "skirt", example: "My skirt swings.", hint: "This ___ hangs from my waist and has no legs.", wrong: ["handbag","trousers"]},
    {word: "trousers", example: "I put on my trousers.", hint: "These long ___ cover both legs to my shoes.", wrong: ["skirt","T-shirt"]},
    {word: "T-shirt", example: "I pack a T-shirt.", hint: "I wear a top shaped like the letter T. It is a ___.", wrong: ["handbag","trousers"]},
    {word: "handbag", example: "My handbag is small.", hint: "Mum carries her purse in a ___.", wrong: ["trousers","T-shirt"]}
  ]},
  {title: "Guess the animal", stage: "Talking together", items: [
    {word: "animal", example: "What animal is this?", hint: "A tiger is a wild ___.", wrong: ["polar bear","fly"]},
    {word: "goat", example: "Our goat climbs high.", hint: "The ___ on the farm has horns and a little beard.", wrong: ["hippo","polar bear"]},
    {word: "hippo", example: "The hippo opens its mouth.", hint: "This huge grey ___ lives in a river and yawns wide.", wrong: ["goat","fly"]},
    {word: "polar bear", example: "A polar bear can swim.", hint: "A big white ___ lives on Arctic ice.", wrong: ["goat","hippo"]},
    {word: "fly", example: "I fly a kite.", hint: "Birds use wings to ___.", wrong: ["hippo","polar bear"]}
  ]},
  {title: "Out and about", stage: "Talking together", items: [
    {word: "bookshop", example: "We visit a bookshop.", hint: "I buy a new story at the ___.", wrong: ["ship","colour"]},
    {word: "street", example: "My street is quiet.", hint: "Our home is on Hill ___.", wrong: ["ship","in front of"]},
    {word: "ship", example: "The ship leaves today.", hint: "We sail on a big ___ with many decks.", wrong: ["street","colour"]},
    {word: "colour", example: "What colour is the bus?", hint: "Red is a bright ___.", wrong: ["bookshop","street"]},
    {word: "in front of", example: "I wait in front of the school.", hint: "The leader walks ahead, ___ the team.", wrong: ["ship","colour"]}
  ]},
  {title: "A free afternoon", stage: "Talking together", items: [
    {word: "hobby", example: "My hobby is painting.", hint: "Something I love doing in my free time is a ___.", wrong: ["skateboard","tablet"]},
    {word: "sport", example: "I try a new sport.", hint: "Swimming is a water ___.", wrong: ["tablet","television"]},
    {word: "skateboard", example: "I ride my skateboard.", hint: "I stand on a board with four wheels. It is a ___.", wrong: ["sport","television"]},
    {word: "tablet", example: "My tablet needs power.", hint: "I tap the screen of my ___ to open a game.", wrong: ["sport","skateboard"]},
    {word: "television", example: "We watch television.", hint: "Another word for TV is ___.", wrong: ["hobby","skateboard"]}
  ]},
  {title: "In a storybook", stage: "Talking together", items: [
    {word: "monster", example: "A monster hides here.", hint: "The ___ in my story roars and has three scary heads.", wrong: ["funny","beautiful"]},
    {word: "alien", example: "My alien is friendly.", hint: "A visitor from another planet is an ___.", wrong: ["scary","beautiful"]},
    {word: "funny", example: "The frog looks funny.", hint: "That joke made me laugh. It was ___.", wrong: ["monster","alien"]},
    {word: "scary", example: "The dark cave looks scary.", hint: "I hid because the film was too ___.", wrong: ["monster","alien"]},
    {word: "beautiful", example: "What a beautiful song!", hint: "These flowers look lovely. They are ___.", wrong: ["monster","alien"]}
  ]},
  {title: "With a friend", stage: "Talking together", items: [
    {word: "love", example: "I love these songs.", hint: "My heart says, “I ___ you.”", wrong: ["fun","great"]},
    {word: "enjoy", example: "I enjoy swimming.", hint: "Have a good trip! I hope you ___ it.", wrong: ["fun","well done"]},
    {word: "fun", example: "This party is fun.", hint: "We have lots of ___ playing games.", wrong: ["enjoy","great"]},
    {word: "great", example: "You did a great job!", hint: "You did a very good job. It was ___!", wrong: ["love","enjoy"]},
    {word: "well done", example: "Well done, little bird!", hint: "You did it all by yourself! ___!", wrong: ["enjoy","fun"]}
  ]},
  {title: "At the end of class", stage: "Talking together", items: [
    {word: "thank you", example: "Thank you for the ride.", hint: "You gave me a gift. I say ___.", wrong: ["pardon","how many"]},
    {word: "pardon", example: "Pardon? I missed that.", hint: "I didn't hear you. I beg your ___?", wrong: ["hooray","how many"]},
    {word: "hooray", example: "Hooray, we did it!", hint: "We cheer, Hip, hip, ___!", wrong: ["pardon","how many"]},
    {word: "see you", example: "See you after lunch!", hint: "Time to go. ___ tomorrow!", wrong: ["hooray","how many"]},
    {word: "how many", example: "How many ducks are there?", hint: "___ wheels are on a bike? Two.", wrong: ["thank you","hooray"]}
  ]},
  {title: "Meet the neighbours", stage: "More ways to speak", items: [
    {word: "Mr", example: "Mr Green grows carrots.", hint: "He uses a title that starts with M and ends with R. ___ Hill.", wrong: ["Miss","hers"]},
    {word: "Miss", example: "Miss Bell teaches music.", hint: "Her title ends in two letters S. We call her ___ Bell.", wrong: ["him","hers"]},
    {word: "Mrs", example: "Mrs Brown tells stories.", hint: "Her title ends in R and S. We call her ___ Fox.", wrong: ["him","hers"]},
    {word: "him", example: "I give him a plum.", hint: "My brother is here. Wave to ___.", wrong: ["Miss","hers"]},
    {word: "hers", example: "That coat is hers.", hint: "The book belongs to my aunt. It is ___.", wrong: ["Miss","Mrs"]}
  ]},
  {title: "A chat at the gate", stage: "More ways to speak", items: [
    {word: "hi", example: "I say hi to the twins.", hint: "Another way to say hello is ___.", wrong: ["bye","don't worry"]},
    {word: "bye", example: "I wave and say bye.", hint: "A short way to say goodbye is ___.", wrong: ["hi","don't worry"]},
    {word: "don't worry", example: "Don't worry, I can help.", hint: "You seem afraid. ___! You are safe with me.", wrong: ["hi","bye"]},
    {word: "oh dear", example: "Oh dear, my sock is wet!", hint: "___! I spilled all the soup.", wrong: ["hi","bye"]},
    {word: "wow", example: "Wow, what a tall tree!", hint: "___! That was an amazing jump!", wrong: ["hi","bye"]}
  ]},
  {title: "A plan for two", stage: "More ways to speak", items: [
    {word: "OK", example: "Is it OK to come in?", hint: "Are you ___ after that fall?", wrong: ["me too","let's"]},
    {word: "fantastic", example: "Your picture is fantastic!", hint: "The show was amazing. It was ___!", wrong: ["me too","let's"]},
    {word: "me too", example: "You like boats? Me too!", hint: "You like pears? ___! I love them.", wrong: ["OK","let's"]},
    {word: "let's", example: "Let's build a den.", hint: "Shall we go? Yes, ___ go together!", wrong: ["fantastic","me too"]},
    {word: "oh", example: "Oh, I see it now.", hint: "___! I just remembered my bag.", wrong: ["me too","let's"]}
  ]},
  {title: "Rackets and bats", stage: "More ways to speak", items: [
    {word: "badminton", example: "We play badminton in pairs.", hint: "We hit a shuttle over a high net in ___.", wrong: ["tennis racket","bat"]},
    {word: "tennis racket", example: "My tennis racket has a red handle.", hint: "I use a ___ to send a yellow ball over the net.", wrong: ["badminton","table tennis"]},
    {word: "bat", example: "I carry my bat.", hint: "A baseball player swings a ___.", wrong: ["badminton","table tennis"]},
    {word: "hit", example: "I hit the ball hard.", hint: "Use the stick to ___ the ball.", wrong: ["badminton","bat"]},
    {word: "table tennis", example: "My dad likes table tennis.", hint: "We play ___ with a tiny ball on a table.", wrong: ["badminton","tennis racket"]}
  ]},
  {title: "A day in town", stage: "More ways to speak", items: [
    {word: "baseball cap", example: "I put on a baseball cap.", hint: "My ___ has a peak to keep the sun out of my eyes.", wrong: ["lorry","closed"]},
    {word: "skateboarding", example: "I go skateboarding with friends.", hint: "I wear a helmet to go ___ on my board.", wrong: ["baseball cap","mat"]},
    {word: "mat", example: "The mat says welcome.", hint: "Wipe your shoes on the ___ by the door.", wrong: ["skateboarding","lorry"]},
    {word: "lorry", example: "A lorry brings new toys.", hint: "A big truck is also called a ___.", wrong: ["mat","closed"]},
    {word: "closed", example: "The library is closed.", hint: "The door is shut. It is ___.", wrong: ["skateboarding","mat"]}
  ]},
  {title: "A party plate", stage: "More ways to speak", items: [
    {word: "bean", example: "I plant a bean.", hint: "We open a pod and find one red ___.", wrong: ["meatballs","chips"]},
    {word: "meatballs", example: "We roll little meatballs.", hint: "We shape meat into little balls to make ___.", wrong: ["bean","sweets"]},
    {word: "chips", example: "I dip my chips in ketchup.", hint: "In Britain, fries are called ___.", wrong: ["meatballs","lots of"]},
    {word: "sweets", example: "We share a bag of sweets.", hint: "In Britain, pieces of candy are called ___.", wrong: ["bean","chips"]},
    {word: "lots of", example: "There are lots of grapes.", hint: "Many guests came. We needed ___ chairs.", wrong: ["meatballs","sweets"]}
  ]},
  {title: "Visiting a friend", stage: "More ways to speak", items: [
    {word: "room", example: "My room has a desk.", hint: "A bedroom is a ___ for sleeping.", wrong: ["board game","soccer"]},
    {word: "flat", example: "We live in a small flat.", hint: "In Britain, an apartment is also called a ___.", wrong: ["board game","soccer"]},
    {word: "store", example: "I visit the toy store.", hint: "Another word for a shop is a ___.", wrong: ["soccer","board game"]},
    {word: "board game", example: "We choose a board game.", hint: "We roll dice and move pieces in a ___.", wrong: ["flat","store"]},
    {word: "soccer", example: "Let's play soccer today.", hint: "In the US, football with a round ball is called ___.", wrong: ["board game","flat"]}
  ]},
  {title: "An art lesson", stage: "More ways to speak", items: [
    {word: "grey", example: "A grey cloud floats by.", hint: "Mix black and white to make ___.", wrong: ["rubber","painting"]},
    {word: "drawing", example: "Here is my drawing.", hint: "This pencil picture is a ___.", wrong: ["double","rubber"]},
    {word: "rubber", example: "Please pass the rubber.", hint: "In Britain, an eraser is called a ___.", wrong: ["drawing","painting"]},
    {word: "painting", example: "My painting is dry.", hint: "A picture made with paints is a ___.", wrong: ["grey","rubber"]},
    {word: "double", example: "I draw a double line.", hint: "Two of the same letter make a ___ letter.", wrong: ["drawing","painting"]}
  ]},
  {title: "A new story", stage: "More ways to speak", items: [
    {word: "a lot of", example: "I see a lot of bananas.", hint: "There is ___ milk in this big jug.", wrong: ["kid","ugly"]},
    {word: "kid", example: "I am a lucky kid.", hint: "Another word for a child is a ___.", wrong: ["a lot of","get"]},
    {word: "nice", example: "What a nice surprise!", hint: "You were kind to me. That was ___ of you.", wrong: ["a lot of","kid"]},
    {word: "ugly", example: "The troll makes an ugly face.", hint: "Her old hat is the opposite of pretty. It is ___.", wrong: ["a lot of","get"]},
    {word: "get", example: "I get a letter today.", hint: "Please go and ___ my book for me.", wrong: ["nice","ugly"]}
  ]},
  {title: "A funny play", stage: "More ways to speak", items: [
    {word: "good", example: "That is a good idea.", hint: "The opposite of bad is ___.", wrong: ["really","thing"]},
    {word: "well", example: "You sing so well!", hint: "I feel ill. I hope I get ___ soon.", wrong: ["really","thing"]},
    {word: "really", example: "I really like your hat.", hint: "Is that true? Did it ___ happen?", wrong: ["silly","thing"]},
    {word: "silly", example: "The clown wears a silly hat.", hint: "He puts socks on his ears for fun. How ___!", wrong: ["well","really"]},
    {word: "thing", example: "I forgot one thing.", hint: "I lost a little ___ called a button.", wrong: ["good","silly"]}
  ]},
  {title: "A note for us", stage: "More ways to speak", items: [
    {word: "at", example: "Meet me at the park.", hint: "We start ___ ten o'clock.", wrong: ["of","us"]},
    {word: "about", example: "We talk about the moon.", hint: "This story tells us all ___ whales.", wrong: ["at","for"]},
    {word: "for", example: "This gift is for you.", hint: "I bought this gift ___ my friend.", wrong: ["about","us"]},
    {word: "of", example: "I see a group of birds.", hint: "Please give me a cup ___ milk.", wrong: ["at","about"]},
    {word: "us", example: "Will you come with us?", hint: "We need help. Can you help ___?", wrong: ["for","of"]}
  ]},
  {title: "A snack to share", stage: "More ways to speak", items: [
    {word: "a lot", example: "We laugh a lot.", hint: "Thank you very much. Thanks ___!", wrong: ["gray","part"]},
    {word: "gray", example: "The kitten has gray fur.", hint: "An elephant is usually ___.", wrong: ["lots","too"]},
    {word: "lots", example: "We have lots to share.", hint: "How much food? ___ of it!", wrong: ["gray","part"]},
    {word: "too", example: "May I come too?", hint: "I am also hungry. I am hungry ___.", wrong: ["gray","lots"]},
    {word: "part", example: "I eat part of my pear.", hint: "A slice is a small ___ of a cake.", wrong: ["gray","too"]}
  ]},
  {title: "My evening list", stage: "More ways to speak", items: [
    {word: "have got", example: "I have got a new book.", hint: "We ___ two cats. They belong to us.", wrong: ["take a photo","tick"]},
    {word: "go to bed", example: "I go to bed at eight.", hint: "I leave the sofa and ___ to read under my blanket.", wrong: ["take a photo","tick"]},
    {word: "go to sleep", example: "The birds go to sleep.", hint: "I close my eyes and ___ until morning.", wrong: ["have got","tick"]},
    {word: "take a photo", example: "I take a photo of the moon.", hint: "Use your camera to ___ of the stars.", wrong: ["go to bed","go to sleep"]},
    {word: "tick", example: "Put a tick in the box.", hint: "Mark each correct answer with a ___.", wrong: ["go to bed","take a photo"]}
  ]},
  {title: "A quiet choice", stage: "More ways to speak", items: [
    {word: "so", example: "It is wet, so we stay in.", hint: "I feel cold, ___ I put on a coat.", wrong: ["which","quiet"]},
    {word: "very", example: "This bag is very heavy.", hint: "The box is ___ small. It fits in my hand.", wrong: ["which","cool"]},
    {word: "which", example: "Which game shall we play?", hint: "___ one do you want, red or blue?", wrong: ["cool","quiet"]},
    {word: "cool", example: "The water feels cool.", hint: "It is a little cold. It feels ___.", wrong: ["very","which"]},
    {word: "quiet", example: "Please be quiet.", hint: "The baby is asleep. Make no noise. Stay ___.", wrong: ["so","very"]}
  ]}
];
