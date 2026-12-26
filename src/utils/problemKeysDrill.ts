const SHORT_DRILL_WORDS: readonly string[] = [
  'about', 'above', 'acid', 'acorn', 'act', 'add', 'after', 'again', 'age', 'ago', 'aim',
  'air', 'all', 'also', 'always', 'amber', 'among', 'ample', 'anchor', 'and', 'angle', 'ankle',
  'apple', 'apron', 'arch', 'area', 'argue', 'army', 'art', 'ask', 'atom', 'aunt', 'auto',
  'avoid', 'awake', 'away', 'axis', 'back', 'badge', 'bag', 'bake', 'band', 'bank', 'bark',
  'barn', 'base', 'basic', 'batch', 'bath', 'beach', 'beam', 'bean', 'bear', 'beat', 'bell',
  'belt', 'bench', 'bend', 'best', 'beta', 'bike', 'bill', 'bind', 'bird', 'bite', 'black',
  'blade', 'blame', 'blank', 'blast', 'blaze', 'blend', 'bless', 'blind', 'blink', 'block',
  'bloom', 'blown', 'blue', 'blunt', 'board', 'boat', 'body', 'boil', 'bold', 'bolt', 'bond',
  'bone', 'book', 'boom', 'boot', 'border', 'born', 'both', 'box', 'brain', 'brake', 'branch',
  'brand', 'brass', 'brave', 'bread', 'break', 'brick', 'brief', 'bright', 'bring', 'broad',
  'brook', 'brown', 'brush', 'build', 'built', 'bunch', 'burn', 'burst', 'busy', 'button',
  'buyer', 'cabin', 'cable', 'cage', 'cake', 'calm', 'camel', 'camp', 'canal', 'candy', 'cape',
  'card', 'care', 'cargo', 'carry', 'cart', 'case', 'cash', 'cast', 'catch', 'cause', 'cave',
  'cease', 'cell', 'cent', 'chain', 'chair', 'chalk', 'champ', 'chant', 'chart', 'chase',
  'cheap', 'check', 'cheek', 'cheer', 'chess', 'chest', 'chief', 'child', 'chill', 'china',
  'chip', 'choir', 'chord', 'chose', 'chunk', 'cider', 'cigar', 'civic', 'civil', 'claim',
  'clamp', 'clash', 'clasp', 'class', 'clean', 'clear', 'clerk', 'click', 'cliff', 'climb',
  'cling', 'clip', 'clock', 'clone', 'close', 'cloth', 'cloud', 'clown', 'club', 'clue',
  'coach', 'coast', 'coat', 'code', 'coil', 'coin', 'cold', 'color', 'comb', 'come', 'comic',
  'cone', 'cook', 'cool', 'copy', 'cord', 'core', 'corn', 'cost', 'couch', 'could', 'count',
  'court', 'cover', 'cozy', 'crack', 'craft', 'crane', 'crash', 'crate', 'crawl', 'crazy',
  'cream', 'creek', 'creep', 'crest', 'crew', 'crisp', 'crop', 'cross', 'crowd', 'crown',
  'crude', 'cruel', 'crush', 'crust', 'cube', 'cubic', 'curve', 'cycle', 'daily', 'dairy',
  'daisy', 'dance', 'dare', 'dark', 'dash', 'data', 'date', 'dawn', 'days', 'deal', 'dear',
  'debit', 'debt', 'debug', 'decay', 'deck', 'deep', 'deer', 'delay', 'delta', 'dense',
  'depot', 'depth', 'desk', 'dial', 'diary', 'dice', 'digit', 'dime', 'dine', 'direct',
  'dirt', 'dish', 'disk', 'dive', 'dock', 'does', 'doll', 'dome', 'done', 'door', 'dose',
  'dot', 'doubt', 'dough', 'dove', 'down', 'dozen', 'draft', 'drag', 'drain', 'drama',
  'drank', 'draw', 'dream', 'dress', 'dried', 'drift', 'drill', 'drink', 'drive', 'drop',
  'drove', 'drum', 'dry', 'duck', 'duel', 'duke', 'dull', 'dumb', 'dump', 'dune', 'dusk',
  'dust', 'duty', 'dwarf', 'dwell', 'each', 'eager', 'eagle', 'early', 'earn', 'earth',
  'ease', 'east', 'easy', 'echo', 'edge', 'edit', 'eight', 'elbow', 'elder', 'elect', 'elite',
  'else', 'ember', 'empty', 'enact', 'end', 'enemy', 'enjoy', 'enter', 'entry', 'equal',
  'equip', 'erase', 'error', 'essay', 'event', 'every', 'exact', 'exam', 'exert', 'exile',
  'exist', 'exit', 'extra', 'fable', 'face', 'fact', 'fade', 'fail', 'faint', 'fair', 'faith',
  'fake', 'fall', 'false', 'fame', 'fancy', 'fang', 'far', 'farm', 'fast', 'fatal', 'fate',
  'fault', 'favor', 'feast', 'feat', 'feed', 'feel', 'feet', 'fell', 'felt', 'fence', 'ferry',
  'fetch', 'fever', 'few', 'fiber', 'field', 'fiery', 'fifth', 'fifty', 'fight', 'file',
  'fill', 'film', 'final', 'find', 'fine', 'fire', 'firm', 'first', 'fish', 'fist', 'five',
  'fixed', 'fizzy', 'flag', 'flame', 'flank', 'flare', 'flash', 'flask', 'flat', 'flaw',
  'fleet', 'flesh', 'flew', 'flex', 'flick', 'fling', 'flint', 'flip', 'float', 'flock',
  'flood', 'floor', 'flora', 'flour', 'flow', 'fluid', 'fluke', 'flush', 'flute', 'foam',
  'focal', 'focus', 'fog', 'fold', 'folk', 'follow', 'fond', 'font', 'food', 'fool', 'foot',
  'force', 'forge', 'form', 'fort', 'forth', 'forty', 'forum', 'found', 'four', 'fox',
  'frame', 'frank', 'fraud', 'free', 'fresh', 'fried', 'front', 'frost', 'frown', 'froze',
  'fruit', 'fuel', 'full', 'fully', 'fume', 'fund', 'funny', 'furry', 'fury', 'fuse', 'fuss',
  'fuzzy', 'gain', 'gale', 'game', 'gang', 'gap', 'gate', 'gauge', 'gaze', 'gear', 'gem',
  'gene', 'genre', 'germ', 'get', 'ghost', 'giant', 'gift', 'gild', 'gill', 'give', 'glad',
  'glare', 'glass', 'glaze', 'gleam', 'glide', 'glint', 'globe', 'gloom', 'glory', 'gloss',
  'glove', 'glow', 'glue', 'goal', 'goat', 'goes', 'gold', 'golf', 'gone', 'good', 'goose',
  'grace', 'grade', 'grain', 'grand', 'grant', 'grape', 'graph', 'grasp', 'grass', 'grate',
  'grave', 'gravel', 'gray', 'graze', 'great', 'greed', 'green', 'greet', 'grew', 'grid',
  'grief', 'grill', 'grim', 'grin', 'grind', 'grip', 'grit', 'groan', 'groom', 'gross',
  'group', 'grove', 'grow', 'grown', 'guard', 'guess', 'guest', 'guide', 'guild', 'guilt',
  'guise', 'guitar', 'gulf', 'gull', 'gulp', 'gush', 'gust', 'habit', 'hail', 'hair', 'half',
  'hall', 'halt', 'hand', 'hang', 'happy', 'harbor', 'hard', 'harm', 'harp', 'harsh', 'haste',
  'hatch', 'hate', 'have', 'haven', 'hawk', 'haze', 'hazy', 'head', 'heal', 'heap', 'hear',
  'heart', 'heat', 'heavy', 'hedge', 'heel', 'held', 'hello', 'helm', 'help', 'herb', 'herd',
  'here', 'hero', 'hide', 'high', 'hike', 'hill', 'hilt', 'hind', 'hint', 'hire', 'hive',
  'hobby', 'hold', 'hole', 'home', 'honey', 'honor', 'hood', 'hoof', 'hook', 'hoop', 'hope',
  'horn', 'horse', 'host', 'hotel', 'hound', 'hour', 'house', 'hover', 'howl', 'huge', 'hull',
  'human', 'humid', 'humor', 'hump', 'hunch', 'hung', 'hunt', 'hurl', 'hurry', 'hurt',
  'hush', 'husk', 'hyena', 'hymn', 'icon', 'idea', 'ideal', 'idle', 'igloo', 'image', 'imply',
  'inbox', 'index', 'inert', 'inner', 'input', 'into', 'iron', 'irony', 'isle', 'issue',
  'item', 'ivory', 'jacket', 'jade', 'jail', 'jam', 'jargon', 'jazz', 'jeans', 'jelly',
  'jerk', 'jest', 'jet', 'jewel', 'jiffy', 'jigsaw', 'job', 'jog', 'join', 'joint', 'joke',
  'jolly', 'jolt', 'joy', 'judge', 'juice', 'juicy', 'jumbo', 'jump', 'june', 'jungle',
  'junk', 'jury', 'just', 'keen', 'keep', 'kelp', 'kept', 'kernel', 'kettle', 'key', 'kick',
  'kid', 'kind', 'king', 'kiosk', 'kiss', 'kite', 'kitty', 'knack', 'knead', 'knee', 'knew',
  'knife', 'knit', 'knob', 'knock', 'knot', 'know', 'known', 'koala', 'label', 'labor',
  'lace', 'lack', 'ladder', 'lady', 'lake', 'lamb', 'lamp', 'lance', 'land', 'lane', 'lapel',
  'lapse', 'large', 'laser', 'last', 'late', 'later', 'laugh', 'lava', 'lawn', 'layer',
  'lazy', 'lead', 'leaf', 'leak', 'lean', 'leap', 'learn', 'lease', 'least', 'leave', 'ledge',
  'left', 'legal', 'lemon', 'lend', 'lens', 'less', 'level', 'lever', 'life', 'lift', 'light',
  'like', 'lilac', 'limb', 'lime', 'limit', 'limp', 'line', 'linen', 'liner', 'link', 'lion',
  'list', 'live', 'lively', 'liver', 'load', 'loaf', 'loan', 'lobby', 'local', 'lock',
  'lodge', 'loft', 'logic', 'lone', 'long', 'look', 'loop', 'loose', 'lord', 'lose', 'loss',
  'lost', 'lotus', 'loud', 'love', 'lower', 'loyal', 'luck', 'lucky', 'lump', 'lunar',
  'lunch', 'lung', 'lure', 'lurk', 'lush', 'lynx', 'lyric', 'macro', 'made', 'magic', 'maid',
  'mail', 'main', 'major', 'make', 'maker', 'male', 'mall', 'malt', 'mango', 'manor', 'many',
  'maple', 'march', 'mark', 'marsh', 'mask', 'mass', 'mast', 'match', 'mate', 'math', 'maze',
  'meadow', 'meal', 'mean', 'meant', 'meat', 'medal', 'media', 'meet', 'melon', 'melt',
  'memo', 'mend', 'menu', 'mercy', 'merge', 'merit', 'merry', 'mesh', 'mess', 'metal',
  'meter', 'midst', 'might', 'mild', 'mile', 'milk', 'mill', 'mimic', 'mind', 'mine', 'minor',
  'mint', 'minus', 'mirth', 'miss', 'mist', 'mite', 'mixed', 'mixer', 'moan', 'moat', 'mock',
  'mode', 'model', 'modem', 'moist', 'mold', 'mole', 'money', 'month', 'mood', 'moon',
  'moor', 'moral', 'more', 'moss', 'most', 'moth', 'motor', 'motto', 'mould', 'mount',
  'mouse', 'mouth', 'move', 'movie', 'much', 'muck', 'muddy', 'muff', 'mule', 'mural',
  'music', 'must', 'mute', 'myth', 'nail', 'name', 'nape', 'nasal', 'navy', 'near', 'neat',
  'neck', 'need', 'nerve', 'nest', 'never', 'new', 'next', 'nice', 'niche', 'night', 'nine',
  'ninth', 'noble', 'nod', 'noise', 'noisy', 'none', 'noon', 'norm', 'north', 'nose', 'note',
  'noun', 'novel', 'nudge', 'nurse', 'nutty', 'nylon', 'oasis', 'oath', 'obey', 'ocean',
  'odd', 'odor', 'offer', 'often', 'oily', 'okay', 'old', 'olive', 'omega', 'omen', 'omit',
  'once', 'only', 'onset', 'onto', 'onyx', 'open', 'opera', 'optic', 'orbit', 'order',
  'organ', 'other', 'otter', 'ought', 'ounce', 'outer', 'oval', 'oven', 'over', 'owed', 'owl',
  'own', 'owner', 'oxide', 'ozone', 'pace', 'pack', 'pact', 'page', 'paid', 'pail', 'pain',
  'paint', 'pair', 'pale', 'palm', 'pane', 'panel', 'panic', 'pant', 'paper', 'park', 'part',
  'party', 'pass', 'past', 'paste', 'patch', 'path', 'pause', 'pave', 'pawn', 'peace',
  'peach', 'peak', 'pear', 'pearl', 'pecan', 'pedal', 'peek', 'peel', 'peer', 'pelt',
  'penny', 'perch', 'perk', 'pest', 'petal', 'phase', 'phone', 'photo', 'piano', 'pick',
  'piece', 'pier', 'pike', 'pile', 'pill', 'pilot', 'pinch', 'pine', 'pink', 'pint', 'pioneer',
  'pipe', 'pitch', 'pivot', 'pixel', 'pizza', 'place', 'plaid', 'plain', 'plan', 'plane',
  'plank', 'plant', 'plate', 'plaza', 'plead', 'plot', 'plow', 'pluck', 'plug', 'plum',
  'plumb', 'plume', 'plump', 'plus', 'plush', 'poem', 'poet', 'point', 'poise', 'poker',
  'polar', 'pole', 'poll', 'pond', 'pony', 'pool', 'poor', 'pope', 'porch', 'pore', 'pork',
  'port', 'pose', 'post', 'pouch', 'pound', 'pour', 'power', 'prank', 'pray', 'press',
  'price', 'pride', 'prime', 'print', 'prior', 'prism', 'prize', 'probe', 'prom', 'prone',
  'proof', 'prop', 'proud', 'prove', 'prowl', 'prune', 'psalm', 'puff', 'pull', 'pulp',
  'pulse', 'pump', 'punch', 'pupil', 'puppy', 'pure', 'purge', 'purse', 'push', 'putt',
  'quack', 'quad', 'quail', 'quake', 'qualm', 'quart', 'queen', 'queer', 'quell', 'query',
  'quest', 'queue', 'quick', 'quiet', 'quill', 'quilt', 'quirk', 'quit', 'quite', 'quiz',
  'quota', 'quote', 'race', 'rack', 'radar', 'radio', 'raft', 'rage', 'raid', 'rail', 'rain',
  'raise', 'rake', 'rally', 'ramp', 'ranch', 'range', 'rank', 'rapid', 'rare', 'rash', 'rate',
  'ratio', 'raven', 'razor', 'reach', 'react', 'read', 'ready', 'real', 'realm', 'ream',
  'reap', 'rear', 'rebel', 'refer', 'reign', 'relax', 'relay', 'relic', 'remit', 'renew',
  'rent', 'repay', 'reply', 'reset', 'resin', 'rest', 'retro', 'reuse', 'rhyme', 'rice',
  'rich', 'ride', 'ridge', 'rifle', 'right', 'rigid', 'rigor', 'rim', 'ring', 'rinse',
  'riot', 'ripe', 'ripen', 'rise', 'risen', 'risk', 'risky', 'rite', 'river', 'road', 'roam',
  'roar', 'roast', 'robe', 'robin', 'robot', 'rock', 'rocky', 'rode', 'rogue', 'role',
  'roll', 'roman', 'roof', 'rook', 'room', 'root', 'rope', 'rose', 'rosy', 'rotor', 'rouge',
  'rough', 'round', 'route', 'rover', 'rowdy', 'royal', 'ruby', 'rude', 'rugby', 'ruin',
  'rule', 'ruler', 'rumor', 'rural', 'rush', 'rust', 'rusty', 'sadly', 'safe', 'sage',
  'said', 'sail', 'saint', 'sake', 'salad', 'sale', 'salon', 'salt', 'salty', 'same', 'sand',
  'sandy', 'sane', 'sang', 'sank', 'sauce', 'sauna', 'save', 'savor', 'scale', 'scalp',
  'scan', 'scant', 'scar', 'scare', 'scarf', 'scary', 'scene', 'scent', 'scoff', 'scold',
  'scoop', 'scope', 'score', 'scorn', 'scout', 'scowl', 'scrap', 'screw', 'scrub', 'seal',
  'seam', 'search', 'seat', 'sect', 'seed', 'seek', 'seem', 'seen', 'self', 'sell', 'send',
  'sense', 'sent', 'serve', 'setup', 'seven', 'sever', 'shade', 'shady', 'shaft', 'shake',
  'shall', 'shame', 'shape', 'share', 'shark', 'sharp', 'shave', 'shawl', 'shear', 'shed',
  'sheen', 'sheep', 'sheer', 'sheet', 'shelf', 'shell', 'shift', 'shine', 'shiny', 'ship',
  'shirt', 'shock', 'shoe', 'shone', 'shook', 'shoot', 'shop', 'shore', 'short', 'shot',
  'shout', 'shove', 'show', 'shown', 'shred', 'shrew', 'shrub', 'shrug', 'shuck', 'shut',
  'shyly', 'side', 'siege', 'sight', 'sign', 'silk', 'silky', 'silly', 'silt', 'silver',
  'since', 'sing', 'sink', 'siren', 'site', 'sixth', 'sixty', 'size', 'skate', 'skill',
  'skim', 'skin', 'skip', 'skirt', 'skull', 'skunk', 'slack', 'slain', 'slam', 'slang',
  'slant', 'slap', 'slash', 'slate', 'sled', 'sleek', 'sleep', 'sleet', 'slept', 'slice',
  'slick', 'slide', 'slime', 'slimy', 'sling', 'slink', 'slip', 'slit', 'slope', 'slot',
  'slow', 'slug', 'slump', 'slung', 'slurp', 'slush', 'slyly', 'smack', 'small', 'smart',
  'smash', 'smear', 'smell', 'smile', 'smirk', 'smite', 'smith', 'smoke', 'smoky', 'snack',
  'snag', 'snail', 'snake', 'snap', 'snare', 'snarl', 'sneak', 'sneer', 'sniff', 'snore',
  'snort', 'snout', 'snow', 'snowy', 'snub', 'snuck', 'snug', 'soak', 'soap', 'soar',
  'sober', 'sock', 'soda', 'sofa', 'soft', 'soil', 'solar', 'sold', 'sole', 'solid', 'solo',
  'solve', 'some', 'song', 'sonic', 'soon', 'soot', 'soothe', 'sorry', 'sort', 'soul', 'sound',
  'soup', 'sour', 'south', 'sown', 'space', 'spade', 'span', 'spare', 'spark', 'spasm',
  'spawn', 'speak', 'spear', 'spec', 'speed', 'spell', 'spend', 'spent', 'spice', 'spicy',
  'spied', 'spike', 'spill', 'spin', 'spine', 'spiny', 'spire', 'spite', 'split', 'spoil',
  'spoke', 'spoof', 'spook', 'spool', 'spoon', 'sport', 'spot', 'spout', 'spray', 'spree',
  'sprig', 'spun', 'spunk', 'spur', 'squad', 'squat', 'squid', 'stack', 'staff', 'stage',
  'stain', 'stair', 'stake', 'stale', 'stalk', 'stall', 'stamp', 'stand', 'stank', 'star',
  'stare', 'stark', 'start', 'stash', 'state', 'stave', 'stay', 'stead', 'steak', 'steal',
  'steam', 'steel', 'steep', 'steer', 'stem', 'step', 'stern', 'stew', 'stick', 'stiff',
  'still', 'stilt', 'sting', 'stink', 'stint', 'stir', 'stock', 'stoic', 'stoke', 'stole',
  'stomp', 'stone', 'stony', 'stood', 'stool', 'stoop', 'stop', 'store', 'stork', 'storm',
  'story', 'stout', 'stove', 'strap', 'straw', 'stray', 'strip', 'strut', 'stub', 'stuck',
  'stud', 'study', 'stuff', 'stump', 'stung', 'stunk', 'stunt', 'style', 'suave', 'such',
  'sugar', 'suit', 'suite', 'sulky', 'sumac', 'sunny', 'super', 'sure', 'surf', 'surge',
  'sushi', 'swab', 'swamp', 'swan', 'swap', 'swarm', 'sway', 'swear', 'sweat', 'sweep',
  'sweet', 'swell', 'swept', 'swift', 'swim', 'swine', 'swing', 'swipe', 'swirl', 'swish',
  'swiss', 'swoon', 'swoop', 'sword', 'swore', 'sworn', 'swung', 'syrup', 'table', 'taboo',
  'tacit', 'tack', 'tacky', 'tact', 'tail', 'take', 'taken', 'tale', 'talk', 'tall', 'tally',
  'talon', 'tame', 'tamer', 'tango', 'tangy', 'tank', 'tape', 'taper', 'tardy', 'tarot',
  'tart', 'task', 'taste', 'tasty', 'taunt', 'tawny', 'taxi', 'teach', 'team', 'tear',
  'tease', 'teddy', 'teen', 'teeth', 'tell', 'tempo', 'tenet', 'tenor', 'tense', 'tent',
  'tenth', 'tepid', 'term', 'terra', 'terse', 'test', 'text', 'thank', 'that', 'thaw',
  'theft', 'their', 'theme', 'then', 'there', 'these', 'thick', 'thief', 'thigh', 'thin',
  'thing', 'think', 'third', 'thorn', 'those', 'three', 'threw', 'throb', 'throw', 'thrum',
  'thud', 'thug', 'thumb', 'thump', 'thus', 'thyme', 'tiara', 'tibia', 'tick', 'tidal',
  'tide', 'tidy', 'tier', 'tiger', 'tight', 'tilde', 'tile', 'till', 'tilt', 'time', 'timid',
  'tine', 'tinge', 'tint', 'tiny', 'tipsy', 'tire', 'titan', 'title', 'toad', 'toast',
  'today', 'toddy', 'tofu', 'toil', 'token', 'told', 'toll', 'tomb', 'tone', 'tongs',
  'tonic', 'took', 'tool', 'tooth', 'topaz', 'topic', 'torch', 'tore', 'torn', 'torso',
  'total', 'totem', 'touch', 'tough', 'tour', 'tow', 'towel', 'tower', 'town', 'toxic',
  'toxin', 'trace', 'track', 'tract', 'trade', 'trail', 'train', 'trait', 'tramp', 'trap',
  'trash', 'trawl', 'tray', 'tread', 'treat', 'tree', 'trend', 'trial', 'tribe', 'trick',
  'tried', 'trim', 'trio', 'trip', 'tripe', 'trite', 'troll', 'troop', 'trope', 'trot',
  'trout', 'trove', 'truce', 'truck', 'true', 'truly', 'trump', 'trunk', 'truss', 'trust',
  'truth', 'tryst', 'tube', 'tuck', 'tuft', 'tulip', 'tulle', 'tumor', 'tuna', 'tune',
  'tunic', 'turbo', 'turf', 'turn', 'tutor', 'twang', 'tweak', 'tweed', 'tweet', 'twice',
  'twig', 'twin', 'twine', 'twirl', 'twist', 'twixt', 'tying', 'type', 'typed', 'ultra',
  'umber', 'umbra', 'uncle', 'under', 'undid', 'undue', 'unfed', 'unfit', 'unify', 'union',
  'unit', 'unite', 'unity', 'unlit', 'unmet', 'unset', 'untie', 'until', 'unwed', 'unzip',
  'upend', 'upper', 'upset', 'urban', 'urge', 'urine', 'usage', 'used', 'user', 'usher',
  'using', 'usual', 'usurp', 'utile', 'utter', 'vague', 'vain', 'vale', 'valid', 'valor',
  'value', 'valve', 'vane', 'vapor', 'vary', 'vase', 'vast', 'vault', 'vaunt', 'veal',
  'veer', 'vegan', 'veil', 'vein', 'veldt', 'venom', 'vent', 'venue', 'verb', 'verge',
  'verse', 'verso', 'verve', 'vest', 'vetch', 'veto', 'vexed', 'vial', 'vibe', 'vicar',
  'vice', 'video', 'view', 'vigil', 'vigor', 'villa', 'vine', 'vinyl', 'viola', 'viper',
  'viral', 'virus', 'visa', 'visit', 'visor', 'vista', 'vital', 'vivid', 'vixen', 'vocal',
  'vodka', 'vogue', 'voice', 'void', 'voila', 'volt', 'vote', 'vouch', 'vowel', 'vying',
  'wacko', 'wafer', 'wage', 'wager', 'wagon', 'wail', 'waist', 'wait', 'waive', 'wake',
  'walk', 'wall', 'waltz', 'wand', 'wane', 'want', 'ward', 'warm', 'warn', 'warp', 'wart',
  'wary', 'wash', 'wasp', 'waste', 'watch', 'water', 'wave', 'waver', 'wax', 'waxy', 'weak',
  'weal', 'wean', 'wear', 'weary', 'weave', 'wedge', 'weed', 'week', 'weep', 'weigh',
  'weird', 'weld', 'well', 'welt', 'wend', 'went', 'wept', 'were', 'west', 'whale', 'wharf',
  'what', 'wheat', 'wheel', 'whelp', 'when', 'where', 'which', 'whiff', 'while', 'whim',
  'whine', 'whiny', 'whip', 'whir', 'whirl', 'whisk', 'white', 'whole', 'whoop', 'whose',
  'wick', 'wide', 'widen', 'wider', 'widow', 'width', 'wield', 'wife', 'wight', 'wild',
  'will', 'wilt', 'wily', 'wimp', 'wimpy', 'wince', 'winch', 'wind', 'windy', 'wine',
  'wing', 'wink', 'wipe', 'wire', 'wiry', 'wise', 'wish', 'wisp', 'wispy', 'witch', 'with',
  'witty', 'woke', 'woken', 'wolf', 'woman', 'women', 'won', 'wood', 'woody', 'wooer',
  'wool', 'woozy', 'word', 'wordy', 'wore', 'work', 'world', 'worm', 'worn', 'worry',
  'worse', 'worst', 'worth', 'would', 'wound', 'woven', 'wrack', 'wrap', 'wrath', 'wreak',
  'wreck', 'wren', 'wrest', 'wring', 'wrist', 'write', 'writ', 'wrong', 'wrote', 'wrung',
  'wryly', 'yacht', 'year', 'yearn', 'yeast', 'yell', 'yield', 'yodel', 'yoke', 'yolk',
  'young', 'your', 'youth', 'zebra', 'zest', 'zesty', 'zip', 'zippy', 'zone', 'zoom',
];

const LETTER_ANCHORS = ['a', 'e', 's', 't', 'n', 'r', 'i', 'o'] as const;
const PUNCT_SAMPLE_WORDS = ['time', 'note', 'word', 'fast', 'keep', 'plan', 'desk', 'type'] as const;

export function normalizeProblemKeys(keys: readonly string[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const raw of keys) {
    const ch = raw.trim().toLowerCase();
    if (ch.length !== 1 || seen.has(ch)) continue;
    seen.add(ch);
    normalized.push(ch);
  }

  return normalized;
}

export function formatProblemKeysLabel(keys: readonly string[], maxShown = 5): string {
  const clean = normalizeProblemKeys(keys);
  if (clean.length === 0) return 'Accuracy';
  const shown = clean.slice(0, maxShown).map((k) => k.toUpperCase());
  const suffix = clean.length > maxShown ? ` +${clean.length - maxShown}` : '';
  return `${shown.join(', ')}${suffix}`;
}

function buildPatternsForKey(key: string): string[] {
  if (/^[a-z]$/.test(key)) {
    const anchors = LETTER_ANCHORS.filter((a) => a !== key);
    const a1 = anchors[0] ?? 'a';
    const a2 = anchors[1] ?? 'e';
    const a3 = anchors[2] ?? 's';
    const a4 = anchors[3] ?? 't';
    return [
      `${key}${key}`,
      `${key}${a1}`,
      `${a1}${key}`,
      `${key}${a2}`,
      `${a3}${key}${a2}`,
      `${key}${a4}${a1}`,
    ];
  }

  if (/^[0-9]$/.test(key)) {
    return [`${key}${key}`, `${key}0`, `1${key}`, `${key}5`, `20${key}`, `${key}2${key}`];
  }

  if (key === '-') {
    return ['well-kept', 'two-step', 'self-made', 'up-to-date'];
  }
  if (key === "'") {
    return ["it's", "don't", "we'll", "you're", "can't"];
  }

  return PUNCT_SAMPLE_WORDS.slice(0, 4).map((w) => `${w}${key}`);
}

function buildShortWordsForKey(key: string, targetCount: number): string[] {
  if (/^[a-z]$/.test(key)) {
    const matches = SHORT_DRILL_WORDS.filter((w) => w.includes(key));
    if (matches.length === 0) return [];
    const out: string[] = [];
    for (let i = 0; i < targetCount; i++) {
      out.push(matches[(i * 5) % matches.length]);
    }
    return out;
  }

  if (/^[0-9]$/.test(key)) {
    return [`${key}0`, `1${key}`, `2${key}5`, `${key}40`, `9${key}`, `20${key}`].slice(
      0,
      targetCount
    );
  }

  return PUNCT_SAMPLE_WORDS.map((w, idx) =>
    idx % 2 === 0 ? `${w}${key}` : `${SHORT_DRILL_WORDS[(idx * 13) % SHORT_DRILL_WORDS.length]}${key}`
  ).slice(0, targetCount);
}

/**
 * Generates a targeted ~2-minute practice drill combining key-transition patterns
 * and short words containing the user's missed problem keys.
 */
export function buildProblemKeysDrillText(keys: readonly string[]): string {
  const cleanKeys = normalizeProblemKeys(keys);
  if (cleanKeys.length === 0) {
    return 'fast calm rhythm type with steady pace and clean focus on each key';
  }

  const letterKeys = cleanKeys.filter((k) => /^[a-z]$/.test(k));

  // Multi-key words that hit 2+ problem keys at once get priority
  const multiHitWords =
    letterKeys.length >= 2
      ? SHORT_DRILL_WORDS.filter(
          (w) => letterKeys.filter((k) => w.includes(k)).length >= 2
        )
      : [];

  const tokens: string[] = [];

  // Block 1: Warm-up key patterns for each problem key
  for (const key of cleanKeys.slice(0, 6)) {
    tokens.push(...buildPatternsForKey(key));
  }

  // Block 2: Short words per problem key + multi-key combo words
  const perKeyWords = cleanKeys.map((k) => buildShortWordsForKey(k, 8));
  for (let round = 0; round < 8; round++) {
    for (let kIdx = 0; kIdx < cleanKeys.length; kIdx++) {
      const word = perKeyWords[kIdx]?.[round];
      if (word) tokens.push(word);
    }
    if (multiHitWords.length > 0) {
      tokens.push(multiHitWords[(round * 3) % multiHitWords.length]);
    }
  }

  // Block 3: Second wave of patterns + short words to sustain a full 2-minute drill
  for (const key of cleanKeys.slice(0, 6)) {
    tokens.push(...buildPatternsForKey(key).slice(0, 3));
  }
  for (let i = 0; i < 18; i++) {
    const key = cleanKeys[i % cleanKeys.length];
    const words = buildShortWordsForKey(key, 6);
    if (words.length > 0) {
      tokens.push(words[(i * 2 + 1) % words.length]);
    }
  }

  return tokens.join(' ').trim();
}
