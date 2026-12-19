// Traditional portraits and original reflection exercises. No field below is a scored subscale.
// Both connections are read in both directions. Schools differ on this interpretation.
export const profiles = {
  1: {
    decision: 'Would I feel at ease with this choice if I had to apply the same rule to everyone?',
    name: 'Reformer',
    preview: 'Reformers notice when actions fall short of ideals.',
    tagline: 'You notice the gap between a principle and what people actually do.',
    motive: 'You want to live by standards you can defend, even when nobody is watching.',
    worry: 'You may worry that letting one small thing slide makes you responsible for what follows.',
    lens: 'When someone proposes an exception, you may wonder whether the next person would get the same chance.',
    strength: 'You can turn a vague promise of fairness into a practice people can count on. You notice whose turn keeps getting missed.',
    friction: 'You may feel responsible for every flaw you see. People who hear the corrections can miss how much of their work you liked.',
    defense: 'When you resent a request, you might become extra polite and do even more than anyone asked. Irritation can be a clue that you wanted to say no.',
    time: 'You may replay an exchange to find the exact words you should have used. Decide whether a short follow-up would help, then let the review end.',
    leadership: 'You can make good work easier to repeat by explaining why a standard matters. Give people a chance to reach it in their own way.',
    work: 'When you review a draft, separate the changes that affect the outcome from the choices that come down to taste.',
    career: 'You might enjoy editing, quality assurance or improving public services. Look for a role where you can fix a recurring problem at its source.',
    practice: 'Before a small task, write down what would make it good enough. Stop when you meet that standard and see whether anyone needed the extra polish.',
    wing: {
      9: 'You may take a quiet route to change, giving people time to understand a new standard before you ask them to adopt it.',
      2: 'You may see teaching as an act of care. Check whether the person wants a suggestion before offering one.'
    },
    lines: {
      4: 'You can give a personal feeling as much room as a principle. Under pressure, you might dwell on being the only one who seems to care.',
      7: 'You can play with several good solutions. When the list of duties gets too long, you might abandon the lot for a new idea.'
    },
    question: 'Which of your standards would you gladly keep even if everyone else did this differently?'
  },
  2: {
    decision: 'If nobody needed my help, would I still feel close to the people involved?',
    name: 'Helper',
    preview: 'Helpers notice small ways to make someone’s day easier.',
    tagline: 'You often notice what would make someone’s day a little easier.',
    motive: 'You want to feel close to people and to know that your presence matters to them.',
    worry: 'You may wonder whether people would still seek you out if you had nothing to give them that day.',
    lens: 'At a gathering you might spot the new arrival looking for a familiar face before you find a seat for yourself.',
    strength: 'You remember the details that make care feel personal. Following up a week after a difficult day can mean as much as helping on the day itself.',
    friction: 'You may offer more than you can sustain and quietly hope the other person will notice. They may take your generous offer at face value.',
    defense: 'It can be easier to notice that a friend needs company than to feel your own loneliness. An invitation to help may carry a wish to spend time together.',
    time: 'You may plan your next free afternoon around someone else’s calendar before checking how much time you need to recover.',
    leadership: 'You can make a newcomer feel that someone is invested in their success. Ask which part they want to try alone, and leave it in their hands.',
    work: 'Make the effort behind your everyday favours visible. When a colleague asks for help, name what you can take on and when you need to leave.',
    career: 'You might enjoy mentoring, community work or helping clients get started. Ask how a team shares the work of looking after people.',
    practice: 'Ask someone for one small favour this week. Thank them and give yourself a day before offering anything in return.',
    wing: {
      1: 'You may express affection through reliability, taking care of ordinary details long after the excitement has passed.',
      3: 'You may enjoy spotting a person’s talent and making an introduction that gives them a chance to show it.'
    },
    lines: {
      4: 'You can tell someone exactly what you miss about them. When you feel overlooked, you might wait for them to guess why you are hurt.',
      8: 'You can set a clear limit on what you will do. If resentment has built up, you may start making decisions for the person you hoped to help.'
    },
    question: 'Who would you like to spend time with even if neither of you needed a thing?'
  },
  3: {
    decision: 'Would I still want this outcome if nobody knew I had achieved it?',
    name: 'Achiever',
    preview: 'Achievers see how to turn ambitious goals into tangible results.',
    tagline: 'You see how an ambition could become a result people can recognise.',
    motive: 'You want your abilities to count for something and the people you respect to see what you can do.',
    worry: 'A setback may raise a more personal question about how much you matter when you have little to show.',
    lens: 'You may quickly pick up what a new group admires and which contribution would earn its respect.',
    strength: 'You can take a large goal and find the first result that makes it feel possible. Seeing that early progress often helps others commit.',
    friction: 'Once you know what gets rewarded, you may get very good at a pursuit you no longer enjoy. It can take a quiet stretch to notice.',
    defense: 'You may step so completely into the role of the capable one that you only recognise your disappointment after everyone has gone home.',
    time: 'Your mind may move to the next milestone before the toast to this one is over. Pause long enough to name what the effort cost and what you enjoyed.',
    leadership: 'You can help people see where their work is going. Give as much credit to the person who prevented a problem as to the one who solved a visible crisis.',
    work: 'In a progress update, include one thing you are still figuring out. It gives colleagues a useful place to offer a hand.',
    career: 'You might enjoy building a business, running a programme or leading a campaign. Consider whose definition of success you would be working towards.',
    practice: 'Spend half an hour on a skill you are willing to be bad at. Keep the first attempt to yourself and notice which part you want to try again.',
    wing: {
      2: 'You may measure a successful project partly by the people you helped along the way. Notice when winning someone over starts to set your priorities.',
      4: 'You may care deeply about leaving a personal signature on a strong result, even when a familiar approach would earn equal praise.'
    },
    lines: {
      6: 'You can put your reputation behind a teammate whose work you trust. Under scrutiny, you might keep checking how others think you did.',
      9: 'You can enjoy a day with nothing to prove. When a goal feels out of reach, you might stay busy with easy errands and leave the key decision untouched.'
    },
    question: 'If you could keep the experience and give away all the credit, which goal would you still choose?'
  },
  4: {
    decision: 'Does this choice express something that feels distinctly mine?',
    name: 'Individualist',
    preview: 'Individualists notice the details that make an experience feel personal.',
    tagline: 'You notice the part of an experience that a familiar description leaves out.',
    motive: 'You want your choices and relationships to feel true to your own experience.',
    worry: 'You may fear being known only through a role that leaves out the parts of you that matter most.',
    lens: 'When others describe a happy occasion, you may also remember a small moment of loss and want to make room for both.',
    strength: 'You can give precise words to mixed feelings. A friend who has just made a welcome change may be relieved that you understand what they miss.',
    friction: 'A vivid sense of what might have been can make an ordinary good day feel thin. You may know more about the appeal of the alternative than its costs.',
    defense: 'When a relationship changes, you may take the distance as evidence of a lasting flaw in yourself. Check what you actually know about the other person’s reasons.',
    time: 'A memory can colour the present in fine detail. When you revisit one, look for something about today that would surprise your earlier self.',
    leadership: 'You can invite people to speak honestly about a difficult change. Leave space for the person who feels quite differently from you.',
    work: 'Tell a collaborator which detail carries the meaning of a piece for you. That gives them a way to preserve it while revising the rest.',
    career: 'You might enjoy design, oral history or qualitative research. Look for work where noticing a subtle difference changes the finished piece.',
    practice: 'Pick a project you care about and spend fifteen minutes on its most ordinary step. Notice whether interest arrives once your hands are busy.',
    wing: {
      3: 'You may enjoy shaping something personal into a form that reaches an audience. Notice which choices still feel like yours after the feedback arrives.',
      5: 'You may prefer to explore a feeling in private, tracing its connections through books, images or a subject you know well.'
    },
    lines: {
      1: 'A steady routine can help you finish a piece you care about. Under strain, you might judge every attempt against an ideal you can barely describe.',
      2: 'You can turn sensitivity into a thoughtful gesture. When you feel unsure of a bond, you may offer more attention than you have energy to give.'
    },
    question: 'What would you notice about today if you gave it as much attention as the moment you wish you could return to?'
  },
  5: {
    decision: 'Do I understand enough to handle this on my own without using up all my energy?',
    name: 'Observer',
    preview: 'Observers like to understand how things work before stepping in.',
    tagline: 'You like to understand how something works before you step in.',
    motive: 'You want to trust your own understanding and have enough time and energy to use it well.',
    worry: 'An open-ended request can feel costly when you cannot tell how much of yourself you will need to give.',
    lens: 'Faced with an unfamiliar problem, you may look for the one missing piece that would make the rest fall into place.',
    strength: 'You can stay with a puzzle after the obvious explanation fails. You might notice that three apparently unrelated problems began with the same small change.',
    friction: 'You may hold back an idea until you can defend every detail. In the meantime, someone else might make a decision your early observation would have changed.',
    defense: 'You may tell the story of a difficult conversation with great precision and only later realise how much it hurt. Distance can help you think, while the other person may still be waiting to hear how you feel.',
    time: 'You may understand a meeting best on the walk home. If you need that pause, tell the group when you will come back with your thoughts.',
    leadership: 'You can teach people how to investigate a hard question. Walk a teammate through a false start as well as the answer so they learn how you revised your thinking.',
    work: 'Agree on the decision, the deadline and a time for a first look. That gives you room to concentrate and lets others plan around your input.',
    career: 'You might enjoy research, engineering or investigative writing. Ask how much uninterrupted time the role offers and who will get to use what you learn.',
    practice: 'On one low-stakes decision, share a provisional answer today. Include what you think, what remains uncertain and what would change your mind.',
    wing: {
      4: 'You may follow a question because it has a private significance you find hard to explain. A sketch or analogy can help someone else see what drew you in.',
      6: 'You may want an explanation that stands up to a hard test. You might seek out a trusted colleague who is willing to find the weak point in your reasoning.'
    },
    lines: {
      7: 'You can let curiosity draw you into a playful experiment with other people. When you feel overloaded, you might open several new lines of inquiry and finish none.',
      8: 'You can act on what you know and stand behind a decision. If you feel cornered, you may shut down a debate before hearing the strongest objection.'
    },
    question: 'When you ask for more information, what would it let you do that you cannot do yet?'
  },
  6: {
    decision: 'If things go wrong, do I know who or what I can count on?',
    name: 'Loyalist',
    preview: 'Loyalists look for what they can count on when plans go wrong.',
    tagline: 'You look for what will hold up when a plan meets trouble.',
    motive: 'You want to know whose word you can rely on, including your own.',
    worry: 'You may fear discovering too late that a safeguard was missing or that support you counted on was uncertain.',
    lens: 'Listening to an optimistic plan, you may immediately wonder who will pick up the phone if something goes wrong.',
    strength: 'You can spot a weak assumption early and keep faith with people when a risk becomes real. Your warning often comes with an offer to help.',
    friction: 'Each new opinion can introduce another reason to doubt a choice. It may be hard to tell when you have learned enough to decide.',
    defense: 'When you feel unsure, a short reply can sound like someone else has doubts about you. Ask what they meant before you build a plan around that impression.',
    time: 'You may rehearse several futures in advance. Give the most plausible risk a plan and decide what evidence would make the others worth revisiting.',
    leadership: 'You can make it safer to raise concerns early. Tell the team which risk you have decided to accept so they know when the discussion is settled.',
    work: 'Pair a concern with a recommendation and a condition for changing course. It helps others hear the judgement behind your questions.',
    career: 'You might enjoy operations, safety reviews or coordinating a community project. Look for colleagues who welcome a difficult question and follow through on promises.',
    practice: 'Make one small, reversible choice before asking for advice. Write down what you expect, then compare it with what actually happens.',
    wing: {
      5: 'You may trust a plan more once you have checked the evidence yourself. A useful stopping point is the moment another check would leave your choice unchanged.',
      7: 'You may find security in having several ways forward. Humour can help a group discuss an awkward risk without losing heart.'
    },
    lines: {
      3: 'You can turn preparation into a visible result. Under pressure, you might take on extra work to prove that you deserve people’s trust.',
      9: 'You can let a sound decision stand and enjoy the quiet afterwards. When uncertainty wears you down, you might agree to a plan just to end the discussion.'
    },
    question: 'What would you recommend if a friend had exactly the evidence you have now?'
  },
  7: {
    decision: 'Will I still have room to change direction if this stops being enjoyable?',
    name: 'Enthusiast',
    preview: 'Enthusiasts see new possibilities even when plans seem settled.',
    tagline: 'You see possibilities where other people see a fixed plan.',
    motive: 'You want the freedom to follow your interests and have something to look forward to.',
    worry: 'You may worry that one commitment will close off better choices or leave you stuck with a difficult feeling.',
    lens: 'When a trip falls through, you may already be imagining three ways to spend the weekend while everyone else takes in the news.',
    strength: 'You can bring an idea from one part of life into another. A game you played with friends might give your team a fresh way to tackle a dull task.',
    friction: 'The excitement of saying yes can hide the cost of keeping several promises at once. Someone else may end up doing the final stretch alone.',
    defense: 'You may find a convincing upside to a disappointment before you have felt the loss. A friend might still need you to sit with the bad news for a minute.',
    time: 'Anticipating the next experience may be half the pleasure for you. Notice when planning tomorrow cuts short something you are enjoying today.',
    leadership: 'You can help a discouraged group imagine another route. Say which ideas are possibilities and which ones you are actually asking people to pursue.',
    work: 'When an appealing new idea appears, write it down and finish the current step. Give yourself a real time to return to the list.',
    career: 'You might enjoy prototyping, event production or teaching a changing subject. Look for projects where you can see what became of your experiments.',
    practice: 'Choose one enjoyable activity and give it twenty uninterrupted minutes. When you feel the urge to switch, stay long enough to notice one new detail.',
    wing: {
      6: 'You may love an adventure most when everyone has a way home. Checking practical details can make it easier to bring friends along.',
      8: 'You may take the first bold step that turns a possibility into a plan. Check who has chosen to join you before setting the pace.'
    },
    lines: {
      1: 'You can bring discipline to an exciting idea. When your options narrow, you might become unusually critical about how others do their part.',
      5: 'You can discover the pleasure of going deeply into one subject. When a commitment feels heavy, you may retreat into research and stop replying.'
    },
    question: 'Which experience would you like to stay with long enough to find out what comes after the first rush?'
  },
  8: {
    decision: 'Will I have a say in what happens if someone pushes me too far?',
    name: 'Challenger',
    preview: 'Challengers notice who holds power and whose voice goes unheard.',
    tagline: 'You pay attention to who gets a say and who holds the power.',
    motive: 'You want room to make your own choices and the strength to protect people you care about.',
    worry: 'You may fear that depending on someone will give them a way to overrule you or let you down.',
    lens: 'When a decision seems final, you may ask who made it and whether the people most affected had a voice.',
    strength: 'You can name an unfair arrangement while there is still time to change it. You may be willing to take the first objection on yourself.',
    friction: 'A lively argument can feel like honest engagement to you. Someone with less authority may hear your opening position as a final decision.',
    defense: 'When you feel hurt, you might go straight to fixing the situation or confronting someone. The people closest to you may never hear what mattered so much.',
    time: 'You may prefer to settle a problem while everyone is in the room. A short pause can give someone else time to find the words to disagree.',
    leadership: 'You can give a team cover to take a difficult stand. Invite the people closest to the problem to speak before you offer your own view.',
    work: 'When you delegate, name the decisions the other person can make alone. Let one of those decisions stand even if you would have chosen differently.',
    career: 'You might enjoy advocacy, negotiation or running an operation. Ask how responsibility is shared and how a junior colleague can challenge a decision.',
    practice: 'Ask someone you trust for help with one specific thing. Tell them why it matters and give them room to choose how they help.',
    wing: {
      7: 'You may be quick to rally people around a bold possibility. Give them a chance to consider the cost before asking for a commitment.',
      9: 'You may be content to wait and watch until a boundary is crossed. Naming that boundary early can spare others a surprising change in tone.'
    },
    lines: {
      2: 'You can show care in a way that makes someone feel backed up. Under stress, you may intervene before asking whether they want you to step in.',
      5: 'You can slow down and investigate before acting. When trust feels shaky, you might hold important information so tightly that others cannot help.'
    },
    question: 'How would you know that someone felt free to tell you no?'
  },
  9: {
    decision: 'Am I setting aside what I want to keep everyone comfortable?',
    name: 'Peacemaker',
    preview: 'Peacemakers can hear several sides of a disagreement at once.',
    tagline: 'You can hear several sides of a disagreement at once.',
    motive: 'You want to feel settled inside and stay connected to people whose wishes differ from yours.',
    worry: 'You may fear that insisting on a preference will disturb a relationship you value.',
    lens: 'In a tense room, you may hear the point two people agree on before either of them hears it.',
    strength: 'You can slow a conversation enough for a quieter person to enter it. People may be willing to reconsider once they know you understood them.',
    friction: 'You may agree before you know what you want. Your real objection can surface later as reluctance to follow through, leaving both sides puzzled.',
    defense: 'A familiar routine can soothe you when a conversation feels difficult. Notice if small jobs suddenly become urgent just as you mean to raise an issue.',
    time: 'A day can fill up with other people’s perfectly reasonable requests. Give one of your own priorities a place on the calendar while the day is still open.',
    leadership: 'You can help people find a decision they can live with. Say where you stand too, especially when the group needs you to make the final call.',
    work: 'At the end of a discussion, name any concern that remains. A quiet room can mean people need more time to think.',
    career: 'You might enjoy facilitation, service design or coordinating work across teams. Look for a role where your own judgement has a clear place in the decision.',
    practice: 'The next time a small choice comes up, say what you would like before asking everyone else. Notice what happens to the connection when preferences differ.',
    wing: {
      8: 'You may be easygoing about everyday choices and surprisingly firm when someone vulnerable is being pushed aside. Try giving your own needs the same protection.',
      1: 'You may help a group agree by finding a fair principle everyone can use. Watch for irritation when others overlook a standard you have kept to yourself.'
    },
    lines: {
      3: 'You can put your own goal in view and take the first step. When you feel unimportant, you might fill the day with tasks that earn quick approval.',
      6: 'You can ask the question that keeps a fragile agreement from falling apart later. Under strain, you might rehearse every way a disagreement could go wrong.'
    },
    question: 'If you knew the relationship could hold a disagreement, what would you say first?'
  }
}

export const sources = [
  { title: 'The Narrative Enneagram · Tour the Nine Types', url: 'https://www.narrativeenneagram.org/tour-the-nine-types/' },
  { title: 'The Enneagram Institute · How the Enneagram System Works', url: 'https://www.enneagraminstitute.com/how-the-enneagram-system-works/' },
  { title: 'The Enneagram School · What Is the Enneagram?', url: 'https://www.theenneagramschool.com/what-is-the-enneagram' }
]
