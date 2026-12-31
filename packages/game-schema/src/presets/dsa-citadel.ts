import { worldSchema, type WorldSpec } from '../schema';

/** Built-in data-structures world. All missions are playable JavaScript challenges. */
export const DSA_CITADEL_WORLD: WorldSpec = worldSchema.parse({
  id: 'dsa-citadel',
  title: 'DSA Citadel',
  subtitle: 'Patterns carved in crystal',
  description:
    'A violet fortress built on three algorithm patterns. Help its keepers solve lookup, string and search puzzles to restore the central crystal.',
  seed: 20260517,
  size: 44,
  flatRadius: 15,
  theme: {
    sky: '#150F33',
    fog: '#0B0920',
    ground: '#3B3F7A',
    groundAccent: '#4A4F96',
    dirt: '#23264A',
    foliage: '#6B5BE6',
    structure: '#3B2F6E',
    accent: '#7057FF',
  },
  spawn: [0, 7.5],
  npcs: [
    {
      id: 'npc-sage',
      name: 'Sage Axiom',
      role: 'Keeper of Patterns',
      color: '#7057FF',
      position: [-4.5, 2.5],
      greeting:
        'The gate asks for two numbers that reach a target. Brute force is slow. Think in maps.',
      missionId: 'dsa-two-sum',
    },
    {
      id: 'npc-rune',
      name: 'Rune',
      role: 'Bridge Warden',
      color: '#00D6C9',
      position: [4.5, 2.0],
      greeting: 'The bridge only forms for words that read the same from both ends.',
      missionId: 'dsa-palindrome',
    },
    {
      id: 'npc-index',
      name: 'Archivist Index',
      role: 'Vault Librarian',
      color: '#FFB547',
      position: [0, -6],
      greeting: 'The vault is sorted. You do not need to check every shelf. Halve the search.',
      missionId: 'dsa-binary-search',
    },
  ],
  structures: [
    { id: 'citadel-crystal', kind: 'crystal', position: [0, 0] },
    { id: 'citadel-tower-west', kind: 'tower', position: [-11, -9], rotation: 0.2 },
    { id: 'citadel-tower-east', kind: 'tower', position: [11, -9], rotation: -0.2 },
    { id: 'citadel-terminal-west', kind: 'terminal', position: [-11, 9], rotation: 0.8 },
    { id: 'citadel-terminal-east', kind: 'terminal', position: [11, 9], rotation: -0.8 },
  ],
  missions: [
    {
      id: 'dsa-two-sum',
      worldId: 'dsa-citadel',
      title: 'The Two Sum Gate',
      summary: 'Find two indices that add up to a target in one pass.',
      objective: 'Write twoSum(nums, target) and pass all test cases.',
      skillIds: ['dsa-arrays-hashing'],
      npcId: 'npc-sage',
      marker: [-4.5, 0.0],
      difficulty: 'intermediate',
      estimatedMinutes: 20,
      xpReward: 200,
      dialogue: {
        offer:
          'Return the indices of the two numbers that add up to the target. A hash map finds them in one pass.',
        inProgress:
          'The gate rejects your answer. Check the order of indices and repeated numbers.',
        completed: 'One pass, two indices, zero wasted steps. The gate remembers your pattern.',
      },
      challenge: {
        id: 'ch-two-sum',
        language: 'javascript',
        title: 'Two Sum',
        description:
          'You receive an array of numbers and a target number. Exactly one pair of numbers adds up to the target. Return the two indices as [i, j] with i < j. Each number can be used only once.',
        objective: 'Return the two indices that add up to target.',
        instructions: [
          'Create a Map that stores each seen number and its index.',
          'For every number, compute partner = target - number.',
          'If the partner is in the map, return [seenIndex, currentIndex].',
          'Otherwise store the current number and continue.',
        ],
        hints: [
          'For each number, ask: what partner value do I need? partner = target - number.',
          'A Map lets you check the partner in constant time.',
          'Check the map before you store the current number so both indices stay distinct.',
        ],
        starterCode: `// Return the indices [i, j] (with i < j) of the two numbers
// that add up to target. Exactly one pair is valid.
function twoSum(nums, target) {
  // TODO: use a Map for a single pass.
  return [];
}`,
        entryPoint: 'twoSum',
        tests: [
          {
            id: 't1',
            description: 'Classic pair at the start',
            input: [[2, 7, 11, 15], 9],
            expected: [0, 1],
          },
          { id: 't2', description: 'Pair in the middle', input: [[3, 2, 4], 6], expected: [1, 2] },
          { id: 't3', description: 'Repeated numbers', input: [[3, 3], 6], expected: [0, 1] },
          {
            id: 't4',
            description: 'Negative numbers',
            input: [[-1, -2, -3, -4, -5], -8],
            expected: [2, 4],
          },
        ],
      },
    },
    {
      id: 'dsa-palindrome',
      worldId: 'dsa-citadel',
      title: 'The Palindrome Bridge',
      summary: 'Check words with two pointers from both ends.',
      objective: 'Write isPalindrome(text) and pass all test cases.',
      skillIds: ['dsa-strings'],
      npcId: 'npc-rune',
      marker: [4.5, -0.5],
      difficulty: 'intermediate',
      estimatedMinutes: 18,
      xpReward: 180,
      dialogue: {
        offer:
          'Clean the text, then compare it from both ends. Ignore letter case and anything that is not a letter or number.',
        inProgress: 'The bridge is unstable. Spaces, commas and capital letters must be ignored.',
        completed: 'The bridge holds. Two pointers, one clean scan.',
      },
      challenge: {
        id: 'ch-palindrome',
        language: 'javascript',
        title: 'Palindrome Bridge',
        description:
          'Return true when the text reads the same forward and backward. Ignore letter case and every character that is not a letter or a number. An empty text counts as a palindrome.',
        objective: 'Return the correct boolean for every text.',
        instructions: [
          'Remove every character that is not a letter or number and lowercase the rest.',
          'Put one pointer at the start and one at the end.',
          'Move both pointers inward while the characters match.',
          'Return false as soon as a pair does not match, otherwise true.',
        ],
        hints: [
          'Lowercase the text and keep only characters that match /[a-z0-9]/.',
          'Two pointers at both ends move toward each other.',
          'A mismatch returns false immediately; the loop finishes with true.',
        ],
        starterCode: `// Return true when the text reads the same forward and backward.
// Ignore letter case and anything that is not a letter or number.
function isPalindrome(text) {
  // TODO: clean the text, then compare with two pointers.
  return false;
}`,
        entryPoint: 'isPalindrome',
        tests: [
          { id: 't1', description: 'Simple word', input: ['racecar'], expected: true },
          {
            id: 't2',
            description: 'Spaces and mixed case',
            input: ['Never odd or even'],
            expected: true,
          },
          { id: 't3', description: 'Not a palindrome', input: ['hello'], expected: false },
          { id: 't4', description: 'Empty text', input: [''], expected: true },
          {
            id: 't5',
            description: 'Punctuation is ignored',
            input: ['A man, a plan, a canal: Panama'],
            expected: true,
          },
          { id: 't6', description: 'Letters and digits', input: ['abc123'], expected: false },
        ],
      },
    },
    {
      id: 'dsa-binary-search',
      worldId: 'dsa-citadel',
      title: 'The Binary Search Vault',
      summary: 'Find a value in sorted data by halving the search space.',
      objective: 'Write binarySearch(sorted, target) and pass all test cases.',
      skillIds: ['dsa-binary-search'],
      npcId: 'npc-index',
      marker: [0, -8.5],
      difficulty: 'intermediate',
      estimatedMinutes: 20,
      xpReward: 220,
      dialogue: {
        offer:
          'The vault array is sorted. Return the index of the target, or -1 when it is missing. Halve the range each step.',
        inProgress: 'The vault stays shut. Watch for infinite loops and off-by-one bounds.',
        completed: 'Logarithmic speed. The vault opens before you finish counting.',
      },
      challenge: {
        id: 'ch-binary-search',
        language: 'javascript',
        title: 'Binary Search',
        description:
          'You receive a sorted array of numbers and a target. Return the index of the target, or -1 when the target is not in the array. The array can be empty.',
        objective: 'Return the target index or -1.',
        instructions: [
          'Start with low = 0 and high = sorted.length - 1.',
          'While low <= high, check the middle element.',
          'Move low up or high down to discard half of the range.',
          'Return -1 after the loop when the target is missing.',
        ],
        hints: [
          'mid = Math.floor((low + high) / 2) is the safe middle.',
          'If sorted[mid] < target, the answer can only be to the right.',
          'Use while (low <= high) so single-element ranges are checked.',
        ],
        starterCode: `// Return the index of target in the sorted array, or -1 if it is missing.
function binarySearch(sorted, target) {
  // TODO: use low and high pointers to halve the range.
  return -1;
}`,
        entryPoint: 'binarySearch',
        tests: [
          {
            id: 't1',
            description: 'Target near the end',
            input: [[1, 3, 5, 7, 9], 7],
            expected: 3,
          },
          { id: 't2', description: 'Missing target', input: [[1, 3, 5, 7, 9], 2], expected: -1 },
          { id: 't3', description: 'Empty array', input: [[], 1], expected: -1 },
          { id: 't4', description: 'Single element', input: [[5], 5], expected: 0 },
          {
            id: 't5',
            description: 'Negative and positive values',
            input: [[-10, -3, 0, 4, 8, 12], 12],
            expected: 5,
          },
        ],
      },
    },
  ],
  source: 'preset',
  createdAt: '2026-12-31T00:00:00.000Z',
});
