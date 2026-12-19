// Each rule pairs two specific answers. A negative ID asks for a low rating.
// Alternatives in one list must support the same wording. These prompts are
// independent of the type scores and never supply a missing response.
const rules = [
  ['readiness', [45], [76, 136], 'What makes you ready?',
    'You enjoy tracing causes and readily imagine what could go wrong. Before one more check, ask what you need most right now. Would a clearer explanation help, or would a plan for handling a setback give you more reassurance?'],
  ['voice', [39], [19, -18], 'Where do you stand?',
    'You can see how people reach different views and seem less inclined to tackle a disagreement head-on. Next time you explain both sides, add one sentence about your own preference. How does that change the conversation?'],
  ['visibility', [23, 145], [-63], 'Skill and visibility',
    'You recognise your own skill and put little effort into looking successful. Try sharing a concrete result with someone who could use your expertise. How does that feel compared with selling yourself?'],
  ['action', [23, 145], [66], 'Confidence and action',
    'You recognise your abilities and also report letting fear stop you from taking a step you wanted. Think of one such moment. What skill did you already have, and what would have made a small first attempt feel safer?'],
  ['voice', [39, 32], [59], 'Understanding and keeping the peace',
    'You can put yourself in another person’s shoes and sometimes hide irritation to spare their feelings. Could you show that you understand them and still tell them what bothered you?'],
  ['visibility', [23, 145], [29, -103], 'Making your work visible',
    'You recognise your skill and seem comfortable letting a result speak for itself. Who might benefit from hearing how you got there?'],
  ['readiness', [45], [86, 106], 'When is the evidence enough?',
    'You enjoy examining causes, yet you can hesitate over a conclusion. Before investigating further, name one fact that would change your next step. How likely are you to find it?'],
  ['voice', [48], [129], 'Speaking up for yourself',
    'You speak up about unfair treatment and can lose sight of your own wishes. If a friend were in your position today, what would you want them to ask for?'],
  ['care', [42, 2, 142], [82], 'Taking a turn receiving help',
    'You readily offer help and feel more comfortable giving it than receiving it. Try accepting one small offer this week. How does it feel to let someone else contribute?'],
  ['standards', [41], [111], 'Whose standard is it?',
    'You expect excellent work and often hear an inner voice telling you what you should do. Would you ask a respected colleague to make the same extra revision?'],
  ['choice', [13], [67], 'Choosing what to finish',
    'You like seeing a project through, yet keeping options open can make choosing hard. Give one option a short trial with a clear end date. What do you learn by finishing that trial?'],
  ['feeling', [37], [117], 'Room for disappointment',
    'You can see hope in a setback and quickly turn to something pleasant when painful feelings surface. Before looking for the upside, try naming what you wish had gone differently.'],
  ['control', [158], [-108], 'Freedom without running the room',
    'You want the final say over your own direction and feel little need to be in charge. In a shared project, which decision would you like to keep, and which would you happily leave to someone else?'],
  ['care', [26], [92, 57], 'Deciding what to promise',
    'You see yourself as dependable on shared tasks and sometimes promise more than you can deliver. Think of a commitment you kept. What did you know about your time when you agreed to it?'],
  ['expression', [24], [43], 'A personal voice and an audience',
    'You want room to create something of your own and know how to win over an audience. Before you ask for feedback, choose one detail you would keep even if nobody noticed it.'],
  ['readiness', [46], [60], 'Trusting a second plan',
    'You prepare another route in case a plan fails, yet a setback can shake your trust in your judgement. Decide in advance what would justify switching plans. Would that make the switch easier?'],
  ['feeling', [34], [85], 'A quiet place to process',
    'You feel events deeply and retreat somewhere familiar when things get difficult. What tells you that time alone has helped and you are ready for company again?'],
  ['privacy', [25], [40], 'Being known on your terms',
    'You value privacy and also want people to know the real you. What is one small thing you would enjoy sharing with someone you trust?'],
  ['care', [12], [82], 'Making room for your needs',
    'You think of others first and find it easier to give help than to receive it. When someone next asks what you need, what is one specific thing you could tell them?'],
  ['visibility', [153], [113], 'What counts as progress?',
    'You like to have something to show for each day, and recognition can spur you on. What would count as a good day if you were the only person who saw the result?'],
  ['expression', [154], [74], 'Giving longing a shape',
    'You feel drawn to express your feelings and often miss something out of reach. Try describing one detail of what you miss. What need does it point to today?'],
  ['privacy', [25], [65], 'Keeping a little distance',
    'You keep your inner life private and can step back emotionally. When you need time to yourself, how could you let a friend know when you want to reconnect?'],
  ['control', [18], [118], 'Directness and vulnerability',
    'You raise difficult issues directly and find it hard to admit when you need help. What would change if you used that same directness to ask for support?'],
  ['voice', [149], [129], 'Small choices',
    'Being flexible helps you get along with others, yet you can lose track of your own wishes. Before the next small group decision, take a moment to name your first choice.'],
  ['control', [148], [78, 80], 'The pace you set',
    'You step in when a group needs direction and sometimes come across forcefully. Try asking for a second view before proposing a plan. Who gets a chance to speak?']
]

export function patterns(answers,translations) {
  const best = ids => {
    let id, strength = 0
    for (const key of ids) {
      const rating = answers[Math.abs(key) - 1]
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) continue
      const distance = (rating - 3) * Math.sign(key)
      if (distance > strength) {
        id = Math.abs(key)
        strength = distance
      }
    }
    return {id, strength}
  }
  const pairs = []
  for (const [index,[theme, left, right, originalTitle, originalText]] of rules.entries()) {
    const [title,text] = translations?.[index] ?? [originalTitle,originalText]
    const a = best(left), b = best(right)
    if (a.id && b.id) pairs.push({theme, title, text, ids: [a.id, b.id], weight: a.strength + b.strength})
  }
  // A pair of strong ratings wins over a pair of moderate ones. Ties keep
  // the editorial order above. Each theme and each answer can appear once.
  const seen = new Set(), result = []
  for (const {theme, title, text, ids} of pairs.sort((a, b) => b.weight - a.weight)) {
    if (seen.has(theme) || ids.some(id => seen.has(id))) continue
    seen.add(theme)
    ids.forEach(id => seen.add(id))
    result.push({title, text, ids})
    if (result.length === 3) break
  }
  return result
}
