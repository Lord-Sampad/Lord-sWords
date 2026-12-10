/**
 * Real-time Client-side Spellcheck Service for DocuWord Pro
 * Includes a curated English dictionary, inflection rule analysis,
 * Damerau-Levenshtein suggestion engine, and custom user dictionary persistence.
 */

import { hunspellEngine } from './hunspellEngine';
import {
  ProofingLanguageId,
  StoredDictionaryPayload,
  tokenizeWordsForLanguage,
} from './proofingDictionaries';

// User dictionary local storage key
const CUSTOM_DICT_STORAGE_KEY = 'docuword_custom_dictionary_v1';
const IGNORED_WORDS_STORAGE_KEY = 'docuword_ignored_words_v1';

export interface MisspelledWord {
  id: string;
  word: string;
  index: number;
  length: number;
  contextSentence?: string;
  suggestions: string[];
}

// Core English dictionary (expanded with common business, tech, academic, and conversational words)
const BASE_DICTIONARY = [
  // Common short & structure words
  'a', 'about', 'above', 'across', 'act', 'active', 'activity', 'add', 'afraid', 'after',
  'again', 'against', 'age', 'ago', 'agree', 'air', 'all', 'allow', 'almost', 'alone',
  'along', 'already', 'also', 'although', 'always', 'am', 'among', 'amount', 'an', 'and',
  'angle', 'angry', 'animal', 'another', 'answer', 'any', 'anyone', 'anything', 'appear', 'apple',
  'apply', 'approach', 'area', 'arm', 'around', 'arrange', 'arrive', 'art', 'article', 'as',
  'ask', 'at', 'attack', 'attempt', 'attend', 'attention', 'attitude', 'audience', 'author', 'authority',
  'auto', 'available', 'average', 'avoid', 'away', 'baby', 'back', 'bad', 'bag', 'balance',
  'ball', 'band', 'bank', 'bar', 'base', 'basic', 'basis', 'battle', 'be', 'bear',
  'beat', 'beautiful', 'beauty', 'because', 'become', 'bed', 'before', 'begin', 'behind', 'believe',
  'bell', 'belong', 'below', 'belt', 'bench', 'bend', 'beneath', 'benefit', 'beside', 'best',
  'better', 'between', 'beyond', 'big', 'bill', 'billion', 'bird', 'birth', 'bit', 'black',
  'block', 'blood', 'blow', 'blue', 'board', 'boat', 'body', 'bone', 'book', 'border',
  'born', 'both', 'bottle', 'bottom', 'boundary', 'box', 'boy', 'brain', 'branch', 'brand',
  'bread', 'break', 'breakfast', 'breath', 'bridge', 'brief', 'bright', 'bring', 'broad', 'brother',
  'brown', 'build', 'building', 'built', 'burn', 'business', 'busy', 'but', 'buy', 'by',
  // C
  'call', 'camera', 'campaign', 'can', 'cancer', 'candidate', 'capital', 'car', 'card', 'care',
  'career', 'careful', 'carry', 'case', 'catch', 'cause', 'cell', 'center', 'central', 'century',
  'certain', 'certainly', 'chair', 'challenge', 'chance', 'change', 'channel', 'character', 'charge', 'check',
  'chemical', 'chief', 'child', 'choice', 'choose', 'church', 'circle', 'circumstance', 'citizen', 'city',
  'civil', 'claim', 'class', 'classic', 'clean', 'clear', 'clearly', 'client', 'climate', 'climb',
  'clock', 'close', 'closely', 'clothes', 'cloud', 'club', 'coach', 'coal', 'coast', 'coat',
  'code', 'coffee', 'cold', 'collect', 'collection', 'college', 'color', 'column', 'combine', 'come',
  'comfort', 'commercial', 'common', 'communication', 'community', 'company', 'compare', 'comparison', 'complete', 'completely',
  'complex', 'computer', 'concept', 'concern', 'condition', 'conference', 'confidence', 'conflict', 'connect', 'connection',
  'consider', 'consideration', 'consist', 'consistent', 'constant', 'constitute', 'contain', 'content', 'continue', 'continuous',
  'contract', 'contrast', 'contribute', 'control', 'conversation', 'cook', 'cool', 'copy', 'corner', 'correct',
  'cost', 'could', 'council', 'count', 'country', 'county', 'couple', 'courage', 'course', 'court',
  'cover', 'crack', 'craft', 'crash', 'create', 'creation', 'creative', 'credit', 'crime', 'crisis',
  'criteria', 'critic', 'critical', 'cross', 'crowd', 'crucial', 'cry', 'cultural', 'culture', 'cup',
  'current', 'currently', 'curriculum', 'custom', 'customer', 'cut', 'cycle',
  // D
  'dad', 'daily', 'damage', 'danger', 'dangerous', 'dark', 'data', 'database', 'date', 'daughter',
  'day', 'dead', 'deal', 'dealer', 'dear', 'death', 'debate', 'debt', 'decade', 'decide',
  'decision', 'deck', 'declare', 'decline', 'decrease', 'deep', 'deeply', 'defense', 'define', 'definition',
  'degree', 'delay', 'deliver', 'delivery', 'demand', 'democracy', 'democrat', 'democratic', 'demonstrate', 'department',
  'depend', 'dependent', 'deposit', 'depth', 'deputy', 'derive', 'describe', 'description', 'design', 'designer',
  'desire', 'desk', 'despite', 'destroy', 'detail', 'detailed', 'determine', 'develop', 'development', 'device',
  'devote', 'dialogue', 'die', 'diet', 'differ', 'difference', 'different', 'difficult', 'difficulty', 'dinner',
  'direct', 'direction', 'directly', 'director', 'directory', 'dirt', 'disaster', 'discipline', 'discover', 'discovery',
  'discuss', 'discussion', 'disease', 'dish', 'dismiss', 'display', 'dispute', 'distance', 'distant', 'distinct',
  'distinction', 'distribute', 'distribution', 'district', 'divide', 'division', 'doctor', 'document', 'documentation', 'dog',
  'dollar', 'domain', 'domestic', 'dominant', 'door', 'double', 'doubt', 'down', 'draft', 'drag',
  'drama', 'dramatic', 'draw', 'drawer', 'drawing', 'dream', 'dress', 'drink', 'drive', 'driver',
  'drop', 'drug', 'dry', 'due', 'during', 'duty',
  // E
  'each', 'eager', 'early', 'earn', 'earth', 'ease', 'easily', 'east', 'eastern', 'easy',
  'eat', 'economic', 'economics', 'economy', 'edge', 'edit', 'edition', 'editor', 'educate', 'education',
  'educational', 'effect', 'effective', 'effectively', 'efficiency', 'efficient', 'effort', 'egg', 'eight', 'either',
  'elderly', 'elect', 'election', 'electric', 'electricity', 'electronic', 'element', 'eliminate', 'elite', 'else',
  'elsewhere', 'email', 'emerge', 'emergency', 'emission', 'emotion', 'emotional', 'emphasis', 'emphasize', 'employ',
  'employee', 'employer', 'employment', 'empty', 'enable', 'encounter', 'encourage', 'end', 'enemy', 'energy',
  'enforcement', 'engage', 'engine', 'engineer', 'engineering', 'english', 'enhance', 'enjoy', 'enormous', 'enough',
  'ensure', 'enter', 'enterprise', 'entertainment', 'entire', 'entirely', 'entity', 'entrance', 'entry', 'environment',
  'environmental', 'episode', 'equal', 'equally', 'equipment', 'era', 'error', 'escape', 'especially', 'essay',
  'essential', 'essentially', 'establish', 'establishment', 'estate', 'estimate', 'ethnic', 'evaluate', 'evaluation', 'even',
  'evening', 'event', 'eventually', 'ever', 'every', 'everybody', 'everyone', 'everything', 'everywhere', 'evidence',
  'evolution', 'evolve', 'exact', 'exactly', 'examination', 'examine', 'example', 'exceed', 'excellent', 'except',
  'exception', 'exchange', 'exciting', 'executive', 'exercise', 'exhibit', 'exist', 'existence', 'existing', 'expand',
  'expansion', 'expect', 'expectation', 'expense', 'expensive', 'experience', 'experiment', 'expert', 'explain', 'explanation',
  'explore', 'explosion', 'export', 'expose', 'exposure', 'express', 'expression', 'extend', 'extension', 'extensive',
  'extent', 'external', 'extra', 'extraordinary', 'extreme', 'extremely', 'eye',
  // F
  'fabric', 'face', 'facility', 'fact', 'factor', 'factory', 'faculty', 'fade', 'fail', 'failure',
  'fair', 'fairly', 'faith', 'fall', 'false', 'familiar', 'family', 'famous', 'fan', 'fantasy',
  'far', 'farm', 'farmer', 'fashion', 'fast', 'fat', 'fate', 'father', 'fault', 'favor',
  'favorite', 'fear', 'feature', 'federal', 'fee', 'feed', 'feel', 'feeling', 'fellow', 'female',
  'fence', 'few', 'fewer', 'fiber', 'fiction', 'field', 'fifteen', 'fifth', 'fifty', 'fight',
  'fighter', 'fighting', 'figure', 'file', 'fill', 'film', 'final', 'finally', 'finance', 'financial',
  'find', 'finding', 'fine', 'finger', 'finish', 'fire', 'firm', 'first', 'fish', 'fishing',
  'fit', 'fitness', 'five', 'fix', 'flag', 'flame', 'flash', 'flat', 'flavor', 'flee',
  'flight', 'float', 'floor', 'flow', 'flower', 'fly', 'focus', 'folk', 'follow', 'following',
  'food', 'foot', 'football', 'for', 'force', 'foreign', 'forest', 'forever', 'forget', 'form',
  'formal', 'format', 'formation', 'former', 'formula', 'forth', 'fortune', 'forward', 'found', 'foundation',
  'founder', 'four', 'fourth', 'frame', 'framework', 'free', 'freedom', 'freeze', 'frequency', 'frequent',
  'frequently', 'fresh', 'friend', 'friendly', 'friendship', 'from', 'front', 'fruit', 'frustration', 'fuel',
  'full', 'fully', 'fun', 'function', 'fund', 'fundamental', 'funding', 'funeral', 'funny', 'furniture',
  'further', 'future',
  // G
  'gain', 'galaxy', 'gallery', 'game', 'gang', 'gap', 'garage', 'garden', 'garlic', 'gas',
  'gate', 'gather', 'gay', 'gaze', 'gear', 'gender', 'gene', 'general', 'generally', 'generate',
  'generation', 'generic', 'generous', 'genetic', 'genius', 'genre', 'gentle', 'gentleman', 'gently', 'genuine',
  'gesture', 'get', 'ghost', 'giant', 'gift', 'gifted', 'girl', 'girlfriend', 'give', 'given',
  'glad', 'glance', 'glass', 'global', 'glove', 'go', 'goal', 'god', 'gold', 'golden',
  'golf', 'good', 'government', 'governor', 'grab', 'grace', 'grade', 'gradually', 'graduate', 'grain',
  'grand', 'grandfather', 'grandmother', 'grant', 'grass', 'grave', 'gray', 'great', 'greatest', 'green',
  'grocery', 'ground', 'group', 'grow', 'growing', 'growth', 'guarantee', 'guard', 'guess', 'guest',
  'guide', 'guideline', 'guilty', 'gun', 'guy',
  // H
  'habit', 'habitat', 'hair', 'half', 'hall', 'hand', 'handful', 'handle', 'hang', 'happen',
  'happy', 'hard', 'hardly', 'hat', 'hate', 'have', 'he', 'head', 'headline', 'headquarters',
  'health', 'healthy', 'hear', 'hearing', 'heart', 'heat', 'heaven', 'heavy', 'height', 'held',
  'helicopter', 'hell', 'hello', 'help', 'helpful', 'her', 'here', 'heritage', 'hero', 'herself',
  'hide', 'high', 'highlight', 'highly', 'highway', 'hill', 'him', 'himself', 'hip', 'hire',
  'his', 'historian', 'historic', 'historical', 'history', 'hit', 'hold', 'hole', 'holiday', 'holy',
  'home', 'homeless', 'honest', 'honey', 'honor', 'hope', 'horizon', 'horror', 'horse', 'hospital',
  'host', 'hot', 'hotel', 'hour', 'house', 'household', 'housing', 'how', 'however', 'huge',
  'human', 'humor', 'hundred', 'hungry', 'hunter', 'hunting', 'hurt', 'husband', 'hypothesis',
  // I
  'i', 'ice', 'idea', 'ideal', 'identification', 'identify', 'identity', 'ie', 'if', 'ignore',
  'ill', 'illegal', 'illness', 'illustrate', 'image', 'imagination', 'imagine', 'immediate', 'immediately', 'immigrant',
  'immigration', 'impact', 'implement', 'implementation', 'implication', 'imply', 'importance', 'important', 'impose', 'impossible',
  'impress', 'impression', 'impressive', 'improve', 'improvement', 'in', 'incentive', 'incident', 'include', 'including',
  'income', 'incorporate', 'increase', 'increased', 'increasing', 'increasingly', 'incredible', 'indeed', 'independence', 'independent',
  'index', 'indian', 'indicate', 'indication', 'individual', 'industrial', 'industry', 'infant', 'infection', 'inflation',
  'influence', 'inform', 'information', 'infrastructure', 'ingredient', 'initial', 'initially', 'initiative', 'injury', 'inner',
  'innocent', 'inquiry', 'inside', 'insight', 'insist', 'inspire', 'install', 'instance', 'instead', 'institution',
  'institutional', 'instruction', 'instructor', 'instrument', 'insurance', 'intellectual', 'intelligence', 'intend', 'intense', 'intensity',
  'intention', 'interaction', 'interest', 'interested', 'interesting', 'internal', 'international', 'internet', 'interpret', 'interpretation',
  'intervention', 'interview', 'into', 'introduce', 'introduction', 'invasion', 'invest', 'investigate', 'investigation', 'investigator',
  'investment', 'investor', 'invite', 'involve', 'involved', 'involvement', 'iraqi', 'irish', 'iron', 'islamic',
  'island', 'israeli', 'issue', 'it', 'italian', 'item', 'its', 'itself',
  // J, K, L
  'jacket', 'jail', 'japanese', 'jet', 'jew', 'jewish', 'job', 'join', 'joint', 'joke',
  'journal', 'journalist', 'journey', 'joy', 'judge', 'judgment', 'juice', 'jump', 'junior', 'jury',
  'just', 'justice', 'justify', 'keep', 'key', 'kick', 'kid', 'kill', 'killer', 'killing',
  'kind', 'king', 'kiss', 'kitchen', 'knee', 'knife', 'knock', 'know', 'knowledge', 'lab',
  'label', 'labor', 'laboratory', 'lack', 'lady', 'lake', 'land', 'landscape', 'language', 'lap',
  'large', 'largely', 'laser', 'last', 'late', 'latter', 'laugh', 'launch', 'law', 'lawsuit',
  'lawyer', 'lay', 'layer', 'lead', 'leader', 'leadership', 'leading', 'leaf', 'league', 'lean',
  'learn', 'learning', 'least', 'leather', 'leave', 'left', 'leg', 'legacy', 'legal', 'legend',
  'legislation', 'legitimate', 'lemon', 'length', 'less', 'lesson', 'let', 'letter', 'level', 'liability',
  'liberal', 'library', 'license', 'lie', 'life', 'lifestyle', 'lifetime', 'lift', 'light', 'like',
  'likely', 'limit', 'limitation', 'limited', 'line', 'link', 'lip', 'list', 'listen', 'listener',
  'literally', 'literary', 'literature', 'little', 'live', 'living', 'load', 'loan', 'local', 'locate',
  'location', 'lock', 'long', 'look', 'loose', 'lose', 'loss', 'lost', 'lot', 'lots',
  'loud', 'love', 'lovely', 'lover', 'low', 'lower', 'luck', 'lucky', 'lunch', 'lung',
  // M
  'machine', 'mad', 'magazine', 'mail', 'main', 'mainly', 'maintain', 'maintenance', 'major', 'majority',
  'make', 'maker', 'makeup', 'male', 'mall', 'man', 'manage', 'management', 'manager', 'manner',
  'manufacturer', 'manufacturing', 'many', 'map', 'margin', 'mark', 'market', 'marketing', 'marriage', 'married',
  'marry', 'mask', 'mass', 'massive', 'master', 'match', 'material', 'math', 'matter', 'may',
  'maybe', 'mayor', 'me', 'meal', 'mean', 'meaning', 'meantime', 'measure', 'measurement', 'meat',
  'mechanism', 'media', 'medical', 'medication', 'medicine', 'medium', 'meet', 'meeting', 'member', 'membership',
  'memory', 'mental', 'mention', 'menu', 'mere', 'merely', 'mess', 'message', 'metal', 'method',
  'mexican', 'middle', 'might', 'military', 'milk', 'million', 'mind', 'mine', 'minister', 'minor',
  'minority', 'minute', 'miracle', 'mirror', 'miss', 'missile', 'mission', 'mistake', 'mix', 'mixture',
  'mm-hmm', 'mode', 'model', 'moderate', 'modern', 'modest', 'modify', 'module', 'mom', 'moment',
  'money', 'monitor', 'month', 'monthly', 'mood', 'moon', 'moral', 'more', 'moreover', 'morning',
  'mortgage', 'most', 'mostly', 'mother', 'motion', 'motivation', 'motor', 'mount', 'mountain', 'mouse',
  'mouth', 'move', 'movement', 'movie', 'much', 'multiple', 'murder', 'muscle', 'museum', 'music',
  'musical', 'musician', 'muslim', 'must', 'mutual', 'my', 'myself', 'mystery', 'myth',
  // N, O
  'naked', 'name', 'narrative', 'narrow', 'nation', 'national', 'native', 'natural', 'naturally', 'nature',
  'near', 'nearby', 'nearly', 'necessarily', 'necessary', 'neck', 'need', 'negative', 'negotiate', 'negotiation',
  'neighbor', 'neighborhood', 'neither', 'nerve', 'nervous', 'net', 'network', 'never', 'nevertheless', 'new',
  'newly', 'news', 'newspaper', 'next', 'nice', 'night', 'nine', 'no', 'nobody', 'nod',
  'noise', 'nomination', 'none', 'nonetheless', 'nor', 'normal', 'normally', 'north', 'northern', 'nose',
  'not', 'note', 'nothing', 'notice', 'notion', 'novel', 'now', 'nowhere', 'nuclear', 'number',
  'numerous', 'nurse', 'nut', 'object', 'objective', 'obligation', 'observation', 'observe', 'observer', 'obtain',
  'obvious', 'obviously', 'occasion', 'occasionally', 'occupation', 'occupy', 'occur', 'ocean', 'odd', 'odds',
  'of', 'off', 'offense', 'offensive', 'offer', 'office', 'officer', 'official', 'often', 'oh',
  'oil', 'ok', 'okay', 'old', 'olympic', 'on', 'once', 'one', 'ongoing', 'onion',
  'online', 'only', 'onto', 'open', 'opening', 'operate', 'operating', 'operation', 'operator', 'opinion',
  'opponent', 'opportunity', 'oppose', 'opposite', 'opposition', 'option', 'or', 'orange', 'order', 'ordinary',
  'organic', 'organization', 'organize', 'orientation', 'origin', 'original', 'originally', 'other', 'others', 'otherwise',
  'ought', 'our', 'ourselves', 'out', 'outcome', 'outside', 'oven', 'over', 'overall', 'overcome',
  'overlook', 'owe', 'own', 'owner',
  // P
  'pace', 'pack', 'package', 'page', 'pain', 'painful', 'paint', 'painter', 'painting', 'pair',
  'pale', 'palm', 'pan', 'panel', 'pant', 'paper', 'parent', 'park', 'parking', 'part',
  'participant', 'participate', 'participation', 'particular', 'particularly', 'partly', 'partner', 'partnership', 'party', 'pass',
  'passage', 'passenger', 'passion', 'past', 'patch', 'path', 'patient', 'pattern', 'pause', 'pay',
  'payment', 'peace', 'peak', 'peer', 'penalty', 'people', 'pepper', 'per', 'perceive', 'percentage',
  'perception', 'perfect', 'perfectly', 'perform', 'performance', 'perhaps', 'period', 'permanent', 'permission', 'permit',
  'person', 'personal', 'personality', 'personally', 'personnel', 'perspective', 'phase', 'phenomenon', 'philosophy', 'phone',
  'photo', 'photograph', 'photographer', 'phrase', 'physical', 'physically', 'physician', 'piano', 'pick', 'picture',
  'pie', 'piece', 'pile', 'pilot', 'pine', 'pink', 'pipe', 'pitch', 'place', 'plan',
  'plane', 'planet', 'planner', 'planning', 'plant', 'plastic', 'plate', 'platform', 'play', 'player',
  'please', 'pleasure', 'plenty', 'plot', 'plus', 'pocket', 'poem', 'poet', 'poetry', 'point',
  'pole', 'police', 'policy', 'political', 'politically', 'politician', 'politics', 'poll', 'pollution', 'pool',
  'poor', 'pop', 'popular', 'population', 'porch', 'port', 'portion', 'portrait', 'portray', 'pose',
  'position', 'positive', 'possess', 'possibility', 'possible', 'possibly', 'post', 'pot', 'potato', 'potential',
  'potentially', 'pound', 'pour', 'poverty', 'powder', 'power', 'powerful', 'practical', 'practice', 'pray',
  'prayer', 'precisely', 'predict', 'prefer', 'preference', 'pregnancy', 'pregnant', 'preparation', 'prepare', 'prescription',
  'presence', 'present', 'presentation', 'preserve', 'president', 'presidential', 'press', 'pressure', 'pretend', 'pretty',
  'prevent', 'previous', 'previously', 'price', 'pride', 'priest', 'primarily', 'primary', 'prime', 'principal',
  'principle', 'print', 'prior', 'priority', 'prison', 'prisoner', 'privacy', 'private', 'probably', 'problem',
  'procedure', 'proceed', 'process', 'produce', 'producer', 'product', 'production', 'profession', 'professional', 'professor',
  'profile', 'profit', 'program', 'progress', 'project', 'prominent', 'promise', 'promote', 'prompt', 'proof',
  'proper', 'properly', 'property', 'proportion', 'proposal', 'propose', 'proposed', 'prosecutor', 'prospect', 'protect',
  'protection', 'protein', 'protest', 'proud', 'prove', 'provide', 'provider', 'province', 'provision', 'psychological',
  'psychology', 'public', 'publication', 'publicly', 'publish', 'publisher', 'pull', 'punishment', 'purchase', 'pure',
  'purpose', 'pursue', 'push', 'put',
  // Q, R
  'qualify', 'quality', 'quarter', 'quarterback', 'quarterly', 'queen', 'question', 'quick', 'quickly', 'quiet',
  'quietly', 'quit', 'quite', 'quote', 'race', 'racial', 'radical', 'radio', 'rail', 'rain',
  'raise', 'range', 'rank', 'rapid', 'rapidly', 'rare', 'rarely', 'rate', 'rather', 'rating',
  'ratio', 'raw', 'reach', 'react', 'reaction', 'read', 'reader', 'reading', 'ready', 'real',
  'reality', 'realize', 'really', 'realm', 'reason', 'reasonable', 'rebel', 'rebuild', 'recall', 'receive',
  'recent', 'recently', 'recipe', 'recognition', 'recognize', 'recommend', 'recommendation', 'record', 'recording', 'recover',
  'recovery', 'recruit', 'red', 'reduce', 'reduction', 'refer', 'reference', 'reflect', 'reflection', 'reform',
  'refugee', 'refuse', 'regard', 'regarding', 'regardless', 'regime', 'region', 'regional', 'register', 'regular',
  'regularly', 'regulate', 'regulation', 'reinforce', 'reject', 'relate', 'relation', 'relationship', 'relative', 'relatively',
  'relax', 'release', 'relevant', 'relief', 'religion', 'religious', 'rely', 'remain', 'remaining', 'remarkable',
  'remember', 'remind', 'remote', 'remove', 'repeat', 'repeatedly', 'replace', 'reply', 'report', 'reporter',
  'represent', 'representation', 'representative', 'republican', 'reputation', 'request', 'require', 'requirement', 'research', 'researcher',
  'resemble', 'reservation', 'resident', 'resist', 'resistance', 'resolution', 'resolve', 'resort', 'resource', 'respect',
  'respond', 'respondent', 'response', 'responsibility', 'responsible', 'rest', 'restaurant', 'restore', 'restriction', 'result',
  'retain', 'retire', 'retirement', 'return', 'reveal', 'revenue', 'review', 'revolution', 'rhythm', 'rice',
  'rich', 'rid', 'ride', 'rider', 'ridge', 'rifle', 'right', 'rim', 'ring', 'rip',
  'rise', 'risk', 'river', 'road', 'rock', 'role', 'roll', 'romantic', 'roof', 'room',
  'root', 'rope', 'rose', 'rough', 'roughly', 'round', 'route', 'routine', 'row', 'rub',
  'rule', 'run', 'running', 'rural', 'rush', 'russian',
  // S
  'sacred', 'sad', 'safe', 'safety', 'sake', 'salad', 'salary', 'sale', 'sales', 'salt',
  'same', 'sample', 'sanction', 'sand', 'satellite', 'satisfaction', 'satisfy', 'sauce', 'save', 'saving',
  'say', 'scale', 'scandal', 'scared', 'scenario', 'scene', 'schedule', 'scheme', 'scholar', 'scholarship',
  'school', 'science', 'scientific', 'scientist', 'scope', 'score', 'scream', 'screen', 'script', 'sea',
  'search', 'season', 'seat', 'second', 'secret', 'secretary', 'section', 'sector', 'secure', 'security',
  'see', 'seed', 'seek', 'seem', 'segment', 'seize', 'select', 'selection', 'self', 'sell',
  'seller', 'senate', 'senator', 'send', 'senior', 'sense', 'sensitive', 'sentence', 'separate', 'sequence',
  'series', 'serious', 'seriously', 'serve', 'service', 'session', 'set', 'setting', 'settle', 'settlement',
  'seven', 'several', 'severe', 'sex', 'sexual', 'shade', 'shadow', 'shake', 'shall', 'shape',
  'share', 'sharp', 'she', 'sheet', 'shelf', 'shell', 'shelter', 'shift', 'shine', 'ship',
  'shirt', 'shit', 'shock', 'shoe', 'shoot', 'shooting', 'shop', 'shopping', 'shore', 'short',
  'shortly', 'shot', 'should', 'shoulder', 'shout', 'show', 'shower', 'shrug', 'shut', 'sick',
  'side', 'sigh', 'sight', 'sign', 'signal', 'significance', 'significant', 'significantly', 'silence', 'silent',
  'silver', 'similar', 'similarly', 'simple', 'simply', 'sin', 'since', 'sing', 'singer', 'single',
  'sink', 'sir', 'sister', 'sit', 'site', 'situation', 'six', 'size', 'ski', 'skill',
  'skin', 'sky', 'slave', 'sleep', 'slice', 'slide', 'slight', 'slightly', 'slip', 'slow',
  'slowly', 'small', 'smart', 'smell', 'smile', 'smoke', 'smooth', 'snap', 'snow', 'so',
  'so-called', 'soccer', 'social', 'society', 'soft', 'softly', 'software', 'soil', 'solar', 'soldier',
  'solid', 'solution', 'solve', 'some', 'somebody', 'somehow', 'someone', 'something', 'sometimes', 'somewhat',
  'somewhere', 'son', 'song', 'soon', 'sophisticated', 'sorry', 'sort', 'soul', 'sound', 'soup',
  'source', 'south', 'southern', 'soviet', 'space', 'spanish', 'speak', 'speaker', 'special', 'specialist',
  'species', 'specific', 'specifically', 'speech', 'speed', 'spend', 'spending', 'spin', 'spirit', 'spiritual',
  'split', 'spokesman', 'sport', 'spot', 'spread', 'spring', 'square', 'squeeze', 'stability', 'stable',
  'staff', 'stage', 'stair', 'stake', 'stand', 'standard', 'standing', 'star', 'stare', 'start',
  'state', 'statement', 'station', 'statistics', 'status', 'stay', 'steady', 'steal', 'steel', 'step',
  'stick', 'still', 'stimulate', 'stock', 'stomach', 'stone', 'stop', 'storage', 'store', 'storm',
  'story', 'straight', 'strange', 'stranger', 'strategic', 'strategy', 'stream', 'street', 'strength', 'strengthen',
  'stress', 'stretch', 'strike', 'string', 'strip', 'stroke', 'strong', 'strongly', 'structure', 'struggle',
  'student', 'studio', 'study', 'stuff', 'stupid', 'style', 'subject', 'submit', 'subsequent', 'substance',
  'substantial', 'succeed', 'success', 'successful', 'successfully', 'such', 'sudden', 'suddenly', 'sue', 'suffer',
  'sufficient', 'sugar', 'suggest', 'suggestion', 'suicide', 'suit', 'summer', 'summit', 'sun', 'super',
  'supply', 'support', 'supporter', 'suppose', 'supposed', 'supreme', 'sure', 'surely', 'surface', 'surgery',
  'surprise', 'surprised', 'surprising', 'surprisingly', 'surround', 'survey', 'survival', 'survive', 'survivor', 'suspect',
  'sustain', 'sustained', 'swear', 'sweep', 'sweet', 'swim', 'swing', 'switch', 'symbol', 'symptom',
  'system',
  // T
  'table', 'tablespoon', 'tactic', 'tail', 'take', 'tale', 'talent', 'talk', 'tall', 'tank',
  'tap', 'tape', 'target', 'task', 'taste', 'tax', 'taxpayer', 'tea', 'teach', 'teacher',
  'teaching', 'team', 'tear', 'teaspoon', 'technical', 'technique', 'technology', 'teen', 'teenager', 'telephone',
  'telescope', 'television', 'tell', 'temperature', 'temporary', 'ten', 'tend', 'tendency', 'tennis', 'tension',
  'tent', 'term', 'terms', 'terrible', 'territory', 'terror', 'terrorism', 'terrorist', 'test', 'testify',
  'testimony', 'testing', 'text', 'than', 'thank', 'thanks', 'that', 'the', 'theater', 'their',
  'them', 'theme', 'themselves', 'then', 'theory', 'therapy', 'there', 'therefore', 'these', 'they',
  'thick', 'thin', 'thing', 'think', 'thinking', 'third', 'thirty', 'this', 'those', 'though',
  'thought', 'thousand', 'threat', 'threaten', 'three', 'throat', 'through', 'throughout', 'throw', 'thus',
  'ticket', 'tie', 'tight', 'time', 'tiny', 'tip', 'tire', 'tired', 'tissue', 'title',
  'to', 'tobacco', 'today', 'toe', 'together', 'tomato', 'tomorrow', 'tone', 'tongue', 'tonight',
  'too', 'tool', 'tooth', 'top', 'topic', 'toss', 'total', 'totally', 'touch', 'tough',
  'tour', 'tourist', 'tournament', 'toward', 'towards', 'tower', 'town', 'toy', 'trace', 'track',
  'trade', 'tradition', 'traditional', 'traffic', 'tragedy', 'trail', 'train', 'trainer', 'training', 'trait',
  'transaction', 'transfer', 'transform', 'transformation', 'transition', 'translate', 'transportation', 'travel', 'treat', 'treatment',
  'treaty', 'tree', 'tremendous', 'trend', 'trial', 'tribe', 'trick', 'trip', 'troop', 'trouble',
  'truck', 'true', 'truly', 'trust', 'truth', 'try', 'tube', 'tunnel', 'turn', 'turnaround',
  'twelve', 'twenty', 'twice', 'twin', 'two', 'type', 'typical', 'typically',
  // U, V, W, X, Y, Z
  'ugly', 'ultimate', 'ultimately', 'unable', 'uncle', 'under', 'undergo', 'understand', 'understanding', 'unfortunately',
  'uniform', 'union', 'unique', 'unit', 'united', 'universal', 'universe', 'university', 'unknown', 'unless',
  'unlike', 'unlikely', 'until', 'unusual', 'up', 'upon', 'upper', 'urban', 'urge', 'us',
  'use', 'used', 'useful', 'user', 'usual', 'usually', 'utility', 'vacation', 'valley', 'valuable',
  'value', 'variable', 'variation', 'variety', 'various', 'vary', 'vast', 'vegetable', 'vehicle', 'venture',
  'version', 'versus', 'very', 'vessel', 'veteran', 'via', 'victim', 'victory', 'video', 'view',
  'viewer', 'village', 'violate', 'violation', 'violence', 'violent', 'virtually', 'virtue', 'virus', 'visible',
  'vision', 'visit', 'visitor', 'visual', 'vital', 'voice', 'volume', 'volunteer', 'vote', 'voter',
  'vulnerable', 'wage', 'wait', 'wake', 'walk', 'wall', 'wander', 'want', 'war', 'warm',
  'warn', 'warning', 'wash', 'waste', 'watch', 'water', 'wave', 'way', 'we', 'weak',
  'wealth', 'wealthy', 'weapon', 'wear', 'weather', 'wedding', 'week', 'weekend', 'weekly', 'weigh',
  'weight', 'welcome', 'welfare', 'well', 'west', 'western', 'wet', 'what', 'whatever', 'wheel',
  'when', 'whenever', 'where', 'whereas', 'whether', 'which', 'while', 'whisper', 'white', 'who',
  'whole', 'whom', 'whose', 'why', 'wide', 'widely', 'widespread', 'wife', 'wild', 'will',
  'willing', 'win', 'wind', 'window', 'wine', 'wing', 'winner', 'winter', 'wipe', 'wire',
  'wisdom', 'wise', 'wish', 'with', 'withdraw', 'within', 'without', 'witness', 'woman', 'wonder',
  'wonderful', 'wood', 'wooden', 'word', 'work', 'worker', 'working', 'works', 'workshop', 'world',
  'worried', 'worry', 'worth', 'would', 'wound', 'wrap', 'write', 'writer', 'writing', 'wrong',
  'yard', 'yeah', 'year', 'yell', 'yellow', 'yes', 'yesterday', 'yet', 'yield', 'you',
  'young', 'your', 'yours', 'yourself', 'youth', 'zone',

  // Tech & Modern Software vocabulary
  'api', 'app', 'application', 'architect', 'architecture', 'async', 'await', 'backend', 'benchmark',
  'blueprint', 'boolean', 'browser', 'btn', 'bug', 'button', 'cache', 'canvas', 'card', 'checkbox',
  'click', 'client', 'cloud', 'codec', 'component', 'config', 'configuration', 'container', 'css',
  'cursor', 'dashboard', 'database', 'deploy', 'deployment', 'desktop', 'dev', 'dialog', 'div',
  'document', 'docuword', 'dom', 'download', 'drawer', 'dropdown', 'edit', 'editor', 'element',
  'email', 'embed', 'endpoint', 'event', 'export', 'fetch', 'file', 'filesystem', 'filter',
  'flex', 'font', 'footer', 'form', 'format', 'formatting', 'framework', 'frontend', 'fullstack',
  'gemini', 'git', 'github', 'grid', 'header', 'height', 'highlight', 'hover', 'html',
  'http', 'https', 'icon', 'iframe', 'image', 'import', 'indent', 'index', 'inline',
  'input', 'insert', 'install', 'instance', 'interface', 'italic', 'javascript', 'json', 'justify',
  'key', 'keyboard', 'layout', 'library', 'link', 'linux', 'list', 'local', 'localhost',
  'login', 'logout', 'margin', 'markdown', 'matrix', 'media', 'menu', 'message', 'metadata',
  'metrics', 'modal', 'module', 'mouse', 'multimedia', 'navigation', 'network', 'node', 'nodejs',
  'number', 'numeric', 'offline', 'online', 'opacity', 'overflow', 'package', 'padding', 'page',
  'pagination', 'palette', 'panel', 'paragraph', 'param', 'parameter', 'parse', 'parser', 'paste',
  'path', 'payload', 'pdf', 'performance', 'picker', 'pixel', 'platform', 'plugin', 'popover',
  'popup', 'port', 'portal', 'position', 'preview', 'print', 'processor', 'production', 'profile',
  'prompt', 'proof', 'proofing', 'protocol', 'provider', 'proxy', 'query', 'queue', 'range',
  'react', 'redo', 'regex', 'render', 'rendering', 'replace', 'repo', 'repository', 'request',
  'reset', 'response', 'responsive', 'ribbon', 'route', 'router', 'row', 'ruler', 'runtime',
  'sanitize', 'save', 'scale', 'schema', 'scope', 'screen', 'screenshot', 'scroll', 'search',
  'section', 'select', 'selection', 'server', 'serverside', 'session', 'setting', 'shortcut', 'sidebar',
  'slider', 'snippet', 'socket', 'software', 'source', 'span', 'spec', 'spellcheck', 'spelling',
  'stack', 'state', 'static', 'status', 'statusbar', 'storage', 'string', 'stroke', 'style',
  'stylesheet', 'svg', 'sync', 'syntax', 'tab', 'table', 'tailwind', 'target', 'template',
  'terminal', 'test', 'text', 'textarea', 'theme', 'thread', 'thumbnail', 'timeout', 'timer',
  'title', 'titlebar', 'toggle', 'token', 'toolbar', 'tooltip', 'transpile', 'typescript', 'ui',
  'underline', 'undo', 'upload', 'uri', 'url', 'user', 'utf', 'util', 'utility', 'validate',
  'validation', 'value', 'variable', 'version', 'video', 'view', 'viewport', 'vite', 'web',
  'webhook', 'webpack', 'websocket', 'width', 'window', 'windows', 'wizard', 'workspace', 'wrapper',
  'xml', 'yaml', 'zip', 'zoom', 'zustand',

  // Common Contractions
  "aren't", "can't", "couldn't", "didn't", "doesn't", "don't", "hadn't", "hasn't", "haven't",
  "he'd", "he'll", "he's", "i'd", "i'll", "i'm", "i've", "isn't", "it's", "let's", "mightn't",
  "mustn't", "shan't", "she'd", "she'll", "she's", "shouldn't", "that's", "there's", "they'd",
  "they'll", "they're", "they've", "we'd", "we're", "we've", "weren't", "what's", "where's",
  "who's", "won't", "wouldn't", "you'd", "you'll", "you're", "you've"
];

// Initialize dictionary Set for O(1) lookups
const dictionarySet = new Set<string>();
BASE_DICTIONARY.forEach((w) => dictionarySet.add(w.toLowerCase()));

// Dynamic user dictionary in localStorage
let customDictionary = new Set<string>();
let ignoredWords = new Set<string>();

// Initialize user dictionaries safely
if (typeof window !== 'undefined') {
  try {
    const savedCustom = localStorage.getItem(CUSTOM_DICT_STORAGE_KEY);
    if (savedCustom) {
      const arr = JSON.parse(savedCustom);
      if (Array.isArray(arr)) arr.forEach((w) => customDictionary.add(w.toLowerCase()));
    }
  } catch (e) {
    console.error('Failed to load custom dictionary:', e);
  }

  try {
    const savedIgnored = sessionStorage.getItem(IGNORED_WORDS_STORAGE_KEY);
    if (savedIgnored) {
      const arr = JSON.parse(savedIgnored);
      if (Array.isArray(arr)) arr.forEach((w) => ignoredWords.add(w.toLowerCase()));
    }
  } catch (e) {
    console.error('Failed to load ignored words:', e);
  }
}

/**
 * Persist custom dictionary to localStorage
 */
function persistCustomDictionary() {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CUSTOM_DICT_STORAGE_KEY, JSON.stringify(Array.from(customDictionary)));
  } catch (e) {
    console.error('Failed to persist custom dictionary:', e);
  }
}

/**
 * Persist ignored words to sessionStorage
 */
function persistIgnoredWords() {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(IGNORED_WORDS_STORAGE_KEY, JSON.stringify(Array.from(ignoredWords)));
  } catch (e) {
    console.error('Failed to persist ignored words:', e);
  }
}

/**
 * Add a word to the user's personal dictionary
 */
// Fast word validity cache for 60fps canvas proofing
const wordValidityCache = new Map<string, boolean>();
const MAX_VALIDITY_CACHE = 15000;

export function clearWordValidityCache(): void {
  wordValidityCache.clear();
}

export function addWordToDictionary(word: string): void {
  const clean = word.trim().toLowerCase();
  if (clean) {
    customDictionary.add(clean);
    wordValidityCache.clear();
    persistCustomDictionary();
    hunspellEngine.add(clean);
  }
}

/**
 * Ignore a word for the current session
 */
export function ignoreWord(word: string): void {
  const clean = word.trim().toLowerCase();
  if (clean) {
    ignoredWords.add(clean);
    wordValidityCache.clear();
    persistIgnoredWords();
  }
}

/**
 * Clear ignored words
 */
export function clearIgnoredWords(): void {
  ignoredWords.clear();
  wordValidityCache.clear();
  persistIgnoredWords();
}

/**
 * Get all user dictionary words
 */
export function getCustomDictionaryWords(): string[] {
  return Array.from(customDictionary);
}

/**
 * Get all ignored words
 */
export function getIgnoredWords(): string[] {
  return Array.from(ignoredWords);
}

export function isWordInCustomDict(word: string): boolean {
  return customDictionary.has(word.trim().toLowerCase());
}

export function isWordIgnored(word: string): boolean {
  return ignoredWords.has(word.trim().toLowerCase());
}

/**
 * Check if a word is in the dictionary or matches common morphological stems (cached)
 */
export function isWordValid(word: string): boolean {
  if (!word) return true;
  const cached = wordValidityCache.get(word);
  if (cached !== undefined) return cached;

  const valid = checkWordValidityInternal(word);
  if (wordValidityCache.size >= MAX_VALIDITY_CACHE) {
    wordValidityCache.clear();
  }
  wordValidityCache.set(word, valid);
  return valid;
}

function checkWordValidityInternal(word: string): boolean {
  if (!word) return true;

  // Clean leading/trailing punctuation while preserving Unicode letters, combining marks, and internal apostrophes
  const cleaned = word
    .trim()
    .replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, '');
  if (!cleaned) return true;

  // Ignore numbers, hex colors, percentages, decimals, or currencies
  if (/^[\$€£¥]?\d+(?:[\.,]\d+)?%?$/.test(cleaned)) return true;
  if (/^0x[0-9a-fA-F]+$/i.test(cleaned)) return true;

  const activeLang = hunspellEngine.getActiveLanguage();

  // Ignore single letters for en-US (except 'a' and 'i'); let CJK/other dictionaries validate directly
  if (cleaned.length === 1 && activeLang === 'en-US') {
    return cleaned.toLowerCase() === 'a' || cleaned.toLowerCase() === 'i';
  }

  // Ignore acronyms / all caps with length <= 6 (e.g. NASA, KPI, USA, HTML, CSS, AI)
  if (/^[A-Z0-9]{2,6}$/.test(cleaned)) return true;

  // Ignore URLs, emails, or file paths
  if (cleaned.includes('/') || cleaned.includes('\\') || cleaned.includes('@') || cleaned.includes('.com') || cleaned.includes('.org')) {
    return true;
  }

  const lower = cleaned.toLowerCase();

  // Check custom user dictionary and ignored set
  if (customDictionary.has(lower) || ignoredWords.has(lower)) {
    return true;
  }

  // Check Hunspell / wordlist engine (if ready)
  const hunspellResult = hunspellEngine.check(cleaned);
  if (hunspellResult !== null) {
    return hunspellResult;
  }

  // Only fall back to built-in English affix heuristics when proofing in en-US
  if (activeLang !== 'en-US') {
    return true;
  }

  // Fallback to base dictionary if Hunspell is still loading in parallel
  if (dictionarySet.has(lower)) {
    return true;
  }

  // OpenOffice en_US Hunspell Affix Rules & Morphological Stemming Engine:
  // 1. Possessives ('s, s')
  if (lower.endsWith("'s") || lower.endsWith("s'")) {
    const stem = lower.replace(/'s$|s'$/, '');
    if (dictionarySet.has(stem) || dictionarySet.has(stem + 's')) return true;
  }

  // 2. Plurals & 3rd Person Singular (-s, -es, -ies, -ves)
  if (lower.endsWith('ies') && lower.length > 4) {
    const stem = lower.slice(0, -3) + 'y';
    if (dictionarySet.has(stem)) return true;
  }
  if (lower.endsWith('ves') && lower.length > 4) {
    const stemF = lower.slice(0, -3) + 'f';
    const stemFe = lower.slice(0, -3) + 'fe';
    if (dictionarySet.has(stemF) || dictionarySet.has(stemFe)) return true;
  }
  if (lower.endsWith('es') && lower.length > 3) {
    const stem1 = lower.slice(0, -2);
    const stem2 = lower.slice(0, -1);
    if (dictionarySet.has(stem1) || dictionarySet.has(stem2)) return true;
  }
  if (lower.endsWith('s') && !lower.endsWith('ss') && lower.length > 2) {
    const stem = lower.slice(0, -1);
    if (dictionarySet.has(stem)) return true;
  }

  // 3. Past tense & participles (-ed, -ied, -d)
  if (lower.endsWith('ied') && lower.length > 4) {
    const stem = lower.slice(0, -3) + 'y';
    if (dictionarySet.has(stem)) return true;
  }
  if (lower.endsWith('ed') && lower.length > 3) {
    const stem1 = lower.slice(0, -2);
    const stem2 = lower.slice(0, -1);
    if (dictionarySet.has(stem1) || dictionarySet.has(stem2)) return true;
    // Doubled consonant stem: stopped -> stop, planned -> plan, referred -> refer
    if (stem1.length >= 3 && stem1[stem1.length - 1] === stem1[stem1.length - 2]) {
      if (dictionarySet.has(stem1.slice(0, -1))) return true;
    }
  }

  // 4. Gerund / Present Participle (-ing)
  if (lower.endsWith('ing') && lower.length > 4) {
    const stem1 = lower.slice(0, -3);
    const stem2 = lower.slice(0, -3) + 'e';
    if (dictionarySet.has(stem1) || dictionarySet.has(stem2)) return true;
    // Doubled consonant: swimming -> swim, running -> run
    if (stem1.length >= 3 && stem1[stem1.length - 1] === stem1[stem1.length - 2]) {
      if (dictionarySet.has(stem1.slice(0, -1))) return true;
    }
  }

  // 5. Adverbs (-ly, -ally)
  if (lower.endsWith('ally') && lower.length > 5) {
    const stem = lower.slice(0, -4) + 'ic';
    const stem2 = lower.slice(0, -4) + 'al';
    if (dictionarySet.has(stem) || dictionarySet.has(stem2)) return true;
  }
  if (lower.endsWith('ly') && lower.length > 3) {
    const stem1 = lower.slice(0, -2);
    const stem2 = lower.slice(0, -2) + 'e';
    const stem3 = lower.slice(0, -2).replace(/i$/, 'y'); // happily -> happy
    if (dictionarySet.has(stem1) || dictionarySet.has(stem2) || dictionarySet.has(stem3)) return true;
  }

  // 6. Comparatives & Superlatives (-er, -est, -ier, -iest)
  if (lower.endsWith('ier') || lower.endsWith('iest')) {
    const cut = lower.endsWith('iest') ? 4 : 3;
    const stem = lower.slice(0, -cut) + 'y';
    if (dictionarySet.has(stem)) return true;
  }
  if ((lower.endsWith('er') || lower.endsWith('est')) && lower.length > 4) {
    const cut = lower.endsWith('est') ? 3 : 2;
    const stem1 = lower.slice(0, -cut);
    const stem2 = lower.slice(0, -cut) + 'e';
    if (dictionarySet.has(stem1) || dictionarySet.has(stem2)) return true;
    if (stem1.length >= 3 && stem1[stem1.length - 1] === stem1[stem1.length - 2]) {
      if (dictionarySet.has(stem1.slice(0, -1))) return true;
    }
  }

  // 7. Derivational Suffixes (-ness, -ment, -able, -ible, -ful, -less, -tion, -ation, -ive, -ity)
  const suffixes = [
    { s: 'ness', replaceWith: ['', 'e', 'y'] },
    { s: 'ment', replaceWith: ['', 'e'] },
    { s: 'able', replaceWith: ['', 'e', 'ate'] },
    { s: 'ible', replaceWith: ['', 'e'] },
    { s: 'ful', replaceWith: ['', 'e', 'y'] },
    { s: 'less', replaceWith: ['', 'e'] },
    { s: 'tion', replaceWith: ['t', 'te', ''] },
    { s: 'ation', replaceWith: ['ate', ''] },
    { s: 'ive', replaceWith: ['', 'e'] },
    { s: 'ity', replaceWith: ['', 'e', 'ic'] },
  ];
  for (const { s, replaceWith } of suffixes) {
    if (lower.endsWith(s) && lower.length > s.length + 3) {
      const base = lower.slice(0, -s.length);
      for (const rep of replaceWith) {
        if (dictionarySet.has(base + rep)) return true;
      }
    }
  }

  // 8. OpenOffice Standard Prefixes (un-, re-, pre-, non-, dis-, mis-, over-, under-, sub-, inter-, anti-)
  const prefixes = ['un', 're', 'pre', 'non', 'dis', 'mis', 'over', 'under', 'sub', 'inter', 'anti', 'auto'];
  for (const p of prefixes) {
    if (lower.startsWith(p) && lower.length > p.length + 3) {
      const stem = lower.slice(p.length);
      if (dictionarySet.has(stem)) return true;
    }
  }

  return false;
}

/**
 * Fast Damerau-Levenshtein distance calculation
 * (considers insertion, deletion, substitution, and transposition of adjacent characters)
 */
export function damerauLevenshtein(a: string, b: string): number {
  const al = a.length;
  const bl = b.length;
  if (a === b) return 0;
  if (Math.abs(al - bl) > 2) return 3; // early exit for efficiency

  const matrix: number[][] = [];
  for (let i = 0; i <= al; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= bl; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= al; i++) {
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        matrix[i - 1][j] + 1, // deletion
        matrix[i][j - 1] + 1, // insertion
        matrix[i - 1][j - 1] + cost // substitution
      );

      // Transposition
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, matrix[i - 2][j - 2] + cost);
      }

      matrix[i][j] = val;
    }
  }

  return matrix[al][bl];
}

/**
 * Suggestions cache to make real-time queries snappy O(1)
 */
const suggestionsCache = new Map<string, string[]>();

/**
 * Generate top spelling suggestions for a misspelled word
 */
export function getSpellingSuggestions(rawWord: string, maxSuggestions = 5): string[] {
  const clean = rawWord
    .trim()
    .replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, '');
  const activeLang = hunspellEngine.getActiveLanguage();
  const minLen = activeLang === 'ja-JP' || activeLang === 'zh-CN' ? 1 : 2;
  if (!clean || clean.length < minLen) return [];

  const lower = clean.toLowerCase();
  if (suggestionsCache.has(lower)) {
    return restoreCasing(rawWord, suggestionsCache.get(lower)!);
  }

  // Try Hunspell JS port morphological and phonetic suggestions first
  const hunspellSuggestions = hunspellEngine.suggest(clean);
  if (hunspellSuggestions !== null && hunspellSuggestions.length > 0) {
    suggestionsCache.set(lower, hunspellSuggestions.slice(0, maxSuggestions));
    return restoreCasing(rawWord, hunspellSuggestions.slice(0, maxSuggestions));
  }

  // Pre-filter candidate words from the dictionary whose length is within +/- 2
  // and share at least the first letter or sound
  const targetLen = lower.length;
  const candidates: { word: string; dist: number }[] = [];

  // Common homophones and phonetic confusions map
  const COMMON_HOMOPHONES: Record<string, string[]> = {
    their: ['there', "they're"],
    there: ['their', "they're"],
    theyre: ["they're", 'their', 'there'],
    your: ["you're"],
    youre: ["you're", 'your'],
    its: ["it's"],
    affect: ['effect'],
    effect: ['affect'],
    accept: ['except'],
    except: ['accept'],
    complement: ['compliment'],
    compliment: ['complement'],
    principal: ['principle'],
    principle: ['principal'],
    weather: ['whether'],
    whether: ['weather'],
    loose: ['lose'],
    lose: ['loose'],
    bare: ['bear'],
    bear: ['bare'],
    site: ['sight', 'cite'],
    sight: ['site', 'cite'],
    cite: ['site', 'sight'],
    peace: ['piece'],
    piece: ['peace'],
    lead: ['led'],
    led: ['lead'],
    past: ['passed'],
    passed: ['past'],
    stationary: ['stationery'],
    stationery: ['stationary'],
    advise: ['advice'],
    advice: ['advise'],
    then: ['than'],
    than: ['then'],
    ensure: ['insure', 'assure'],
    insure: ['ensure', 'assure'],
    discreet: ['discrete'],
    discrete: ['discreet'],
    capital: ['capitol'],
    capitol: ['capital'],
    aloud: ['allowed'],
    allowed: ['aloud'],
    defiantly: ['definitely'],
  };

  if (COMMON_HOMOPHONES[lower]) {
    for (const phWord of COMMON_HOMOPHONES[lower]) {
      candidates.push({ word: phWord, dist: 0.1 });
    }
  }

  // Common typo corrections map for instant accuracy
  const COMMON_TYPOS: Record<string, string[]> = {
    'teh': ['the'],
    'recieve': ['receive'],
    'recieved': ['received'],
    'recieving': ['receiving'],
    'occurance': ['occurrence'],
    'definately': ['definitely'],
    'seperate': ['separate'],
    'seperated': ['separated'],
    'untill': ['until'],
    'writting': ['writing'],
    'calender': ['calendar'],
    'goverment': ['government'],
    'beleive': ['believe'],
    'acheive': ['achieve'],
    'tommorow': ['tomorrow'],
    'adress': ['address'],
    'reccomend': ['recommend'],
    'experiance': ['experience'],
    'succesful': ['successful'],
    'thier': ['their'],
    'truely': ['truly'],
    'accomodate': ['accommodate'],
    'wich': ['which'],
    'becuase': ['because'],
    'alot': ['a lot'],
    'wierd': ['weird'],
    'occured': ['occurred'],
    'neccessary': ['necessary'],
    'comittee': ['committee'],
  };

  if (COMMON_TYPOS[lower]) {
    const list = COMMON_TYPOS[lower];
    suggestionsCache.set(lower, list);
    return restoreCasing(rawWord, list);
  }

  // Scan dictionary candidates
  for (const dictWord of dictionarySet) {
    if (Math.abs(dictWord.length - targetLen) > 2) continue;

    // Favor candidates sharing start/end letters
    const startsMatch = dictWord[0] === lower[0];
    const dist = damerauLevenshtein(lower, dictWord);

    if (dist <= 2) {
      // Bonus score for matching first letter
      const adjustedDist = startsMatch ? dist : dist + 0.5;
      candidates.push({ word: dictWord, dist: adjustedDist });
    }
  }

  // Also check user dictionary
  for (const customWord of customDictionary) {
    if (Math.abs(customWord.length - targetLen) > 2) continue;
    const dist = damerauLevenshtein(lower, customWord);
    if (dist <= 2) {
      candidates.push({ word: customWord, dist: dist - 0.2 }); // slightly favor custom words
    }
  }

  // Sort by lowest distance first, then length proximity
  candidates.sort((a, b) => {
    if (a.dist !== b.dist) return a.dist - b.dist;
    return Math.abs(a.word.length - targetLen) - Math.abs(b.word.length - targetLen);
  });

  const results = candidates.slice(0, maxSuggestions).map((c) => c.word);
  suggestionsCache.set(lower, results);

  return restoreCasing(rawWord, results);
}

/**
 * Restore capitalization style (TitleCase or UPPERCASE) to suggestions
 */
function restoreCasing(original: string, suggestions: string[]): string[] {
  const isAllUpper = original.length > 1 && original === original.toUpperCase();
  const isTitleCase = original.length > 0 && original[0] === original[0].toUpperCase() && original.slice(1) === original.slice(1).toLowerCase();

  return suggestions.map((s) => {
    if (isAllUpper) return s.toUpperCase();
    if (isTitleCase) return s.charAt(0).toUpperCase() + s.slice(1);
    return s;
  });
}

/**
 * Scan plain text or HTML extracted string and return all misspelled words with offsets
 */
export function scanTextForMisspellings(
  text: string,
  extraCustomWords?: string[],
  extraIgnoredWords?: string[]
): MisspelledWord[] {
  if (!text || !text.trim()) return [];

  if (extraCustomWords && Array.isArray(extraCustomWords)) {
    extraCustomWords.forEach((w) => customDictionary.add(w.toLowerCase()));
  }
  if (extraIgnoredWords && Array.isArray(extraIgnoredWords)) {
    extraIgnoredWords.forEach((w) => ignoredWords.add(w.toLowerCase()));
  }

  const activeLang = hunspellEngine.getActiveLanguage();
  const tokens = tokenizeWordsForLanguage(text, activeLang);
  const results: MisspelledWord[] = [];

  for (let i = 0; i < tokens.length; i++) {
    const rawWord = tokens[i].word;
    const index = tokens[i].index;
    const lower = rawWord.toLowerCase();

    // Fast check against custom dictionary and session ignored words
    if (customDictionary.has(lower) || ignoredWords.has(lower)) {
      continue;
    }

    // Check if word is valid
    if (!isWordValid(rawWord)) {
      // Extract surrounding context sentence (up to 35 chars before and after)
      const startContext = Math.max(0, index - 35);
      const endContext = Math.min(text.length, index + rawWord.length + 35);
      const snippet = text.slice(startContext, endContext).replace(/\s+/g, ' ').trim();
      const contextSentence = (startContext > 0 ? '...' : '') + snippet + (endContext < text.length ? '...' : '');

      results.push({
        id: `err-${index}-${rawWord.toLowerCase()}`,
        word: rawWord,
        index,
        length: rawWord.length,
        contextSentence,
        suggestions: getSpellingSuggestions(rawWord, 4),
      });
    }
  }

  return results;
}

export function setSpellCheckerLanguagePayload(
  langId: ProofingLanguageId,
  payload: StoredDictionaryPayload | null
): void {
  wordValidityCache.clear();
  suggestionsCache.clear();
  hunspellEngine.applySerializedPayload(langId, payload);
}

export const subscribeHunspellLoaded = (
  cb: (ready: boolean, langId?: ProofingLanguageId) => void
) =>
  hunspellEngine.subscribe((ready, langId) => {
    wordValidityCache.clear();
    suggestionsCache.clear();
    cb(ready, langId);
  });

export const getHunspellStatus = () => hunspellEngine.getStatus();
