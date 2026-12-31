import { worldSchema, type WorldSpec } from '../schema';

/** Built-in starter world. All missions are playable JavaScript challenges. */
export const JS_FOUNDRY_WORLD: WorldSpec = worldSchema.parse({
  id: 'js-foundry',
  title: 'JavaScript Foundry',
  subtitle: 'Where code becomes light',
  description:
    'A voxel workshop island powered by a sleeping beacon. Learn JavaScript values, logic and loops by helping three builders wake the Foundry.',
  seed: 20260401,
  size: 44,
  flatRadius: 15,
  theme: {
    sky: '#0E1633',
    fog: '#0A0F22',
    ground: '#3D9E63',
    groundAccent: '#57C97B',
    dirt: '#6B4A34',
    foliage: '#2E9E6B',
    structure: '#3A4266',
    accent: '#00D6C9',
  },
  spawn: [0, 7.5],
  npcs: [
    {
      id: 'npc-nova',
      name: 'Nova',
      role: 'Beacon Guide',
      color: '#7057FF',
      position: [-4.5, 3.5],
      greeting: 'New arrivals always start at the beacon. I can show you how values become light.',
      missionId: 'js-beacon-basics',
    },
    {
      id: 'npc-bolt',
      name: 'Bolt',
      role: 'Gate Mechanic',
      color: '#FFB547',
      position: [5, 2.5],
      greeting: 'Halt! This gate only opens for players with strong logic.',
      missionId: 'js-gate-functions',
    },
    {
      id: 'npc-mira',
      name: 'Mira',
      role: 'Vault Keeper',
      color: '#00D6C9',
      position: [-3.5, -5.5],
      greeting: 'The shard vault hums when every shard is counted correctly.',
      missionId: 'js-shard-arrays',
    },
  ],
  structures: [
    { id: 'foundry-campfire', kind: 'campfire', position: [0, 0] },
    { id: 'foundry-house', kind: 'house', position: [-11, -9], rotation: 0.4 },
    { id: 'foundry-tower', kind: 'tower', position: [11, -9.5], rotation: -0.3 },
    { id: 'foundry-terminal-north', kind: 'terminal', position: [-11, 8], rotation: 0.9 },
    { id: 'foundry-crystal', kind: 'crystal', position: [11, 8] },
  ],
  missions: [
    {
      id: 'js-beacon-basics',
      worldId: 'js-foundry',
      title: 'Light the Beacon',
      summary: 'Turn a player name and level into a glowing player tag.',
      objective: 'Write createPlayerTag(name, level) and pass all test cases.',
      skillIds: ['js-basics'],
      npcId: 'npc-nova',
      marker: [-4.5, 1.0],
      difficulty: 'beginner',
      estimatedMinutes: 10,
      xpReward: 120,
      dialogue: {
        offer:
          'The beacon is dark. Write a function that builds a player tag like "[LVL 7] NOVA", and the crystal will wake up.',
        inProgress: 'The beacon still waits. Check the tag format and run your code again.',
        completed: 'The beacon burns again. You used variables and strings like a real builder.',
      },
      challenge: {
        id: 'ch-tag-builder',
        language: 'javascript',
        title: 'Build a Player Tag',
        description:
          'The beacon reads a player tag to decide who is allowed to light it. A tag looks like "[LVL 7] NOVA": the level goes inside square brackets, the name is uppercase, and one space separates them.',
        objective: 'Return the formatted tag string for any name and level.',
        instructions: [
          'Uppercase the name with .toUpperCase().',
          'Put the level inside "[LVL " and "]".',
          'Join both parts with a single space after the closing bracket.',
        ],
        hints: [
          'Start your return line with a string that contains "[LVL ".',
          'Call name.toUpperCase() before you join the pieces.',
          'Check that one space sits between "]" and the uppercase name.',
        ],
        starterCode: `// Return a tag like "[LVL 7] NOVA".
// Rule: uppercase the name and put the level inside square brackets.
function createPlayerTag(name, level) {
  // TODO: build and return the tag.
  return '';
}`,
        entryPoint: 'createPlayerTag',
        tests: [
          {
            id: 't1',
            description: 'Lowercase name becomes uppercase',
            input: ['nova', 7],
            expected: '[LVL 7] NOVA',
          },
          {
            id: 't2',
            description: 'Works for any name',
            input: ['Byte', 1],
            expected: '[LVL 1] BYTE',
          },
          {
            id: 't3',
            description: 'Level zero is valid',
            input: ['', 0],
            expected: '[LVL 0] ',
          },
          {
            id: 't4',
            description: 'Two-digit levels work',
            input: ['mira', 42],
            expected: '[LVL 42] MIRA',
          },
        ],
      },
    },
    {
      id: 'js-gate-functions',
      worldId: 'js-foundry',
      title: 'Open the Logic Gate',
      summary: 'Combine two conditions so the gate opens at the right time.',
      objective: 'Write canEnterGate(strength, hasKey) and pass all test cases.',
      skillIds: ['js-functions'],
      npcId: 'npc-bolt',
      marker: [5, -0.2],
      difficulty: 'beginner',
      estimatedMinutes: 12,
      xpReward: 140,
      dialogue: {
        offer:
          'The gate opens when strength is 10 or more, or when the player carries a key. Write canEnterGate and prove every case.',
        inProgress: 'Not yet. Test players with low strength, with a key, and with neither.',
        completed: 'Clean logic. The gate obeys your function now. Walk through.',
      },
      challenge: {
        id: 'ch-logic-gate',
        language: 'javascript',
        title: 'Gate Access Check',
        description:
          'The gate has two rules. A player can enter when their strength is at least 10 OR when they carry a key. Return true when the player can enter, and false when they cannot.',
        objective: 'Return the correct boolean for every strength and key combination.',
        instructions: [
          'Check whether strength is 10 or more with >=.',
          'Use the logical OR operator || so either rule can open the gate.',
          'Return the boolean result directly.',
        ],
        hints: [
          'Compare with strength >= 10.',
          'The || operator returns true when the left or the right side is true.',
          'Try returning the whole condition in one line.',
        ],
        starterCode: `// The gate opens when strength is 10 or more
// OR when the player carries a key.
function canEnterGate(strength, hasKey) {
  // TODO: return true when the gate should open.
  return false;
}`,
        entryPoint: 'canEnterGate',
        tests: [
          {
            id: 't1',
            description: 'Strong player without a key',
            input: [12, false],
            expected: true,
          },
          { id: 't2', description: 'Weak player with a key', input: [5, true], expected: true },
          {
            id: 't3',
            description: 'Weak player without a key',
            input: [4, false],
            expected: false,
          },
          { id: 't4', description: 'Exactly ten is enough', input: [10, false], expected: true },
          {
            id: 't5',
            description: 'Nine with a key still enters',
            input: [9, true],
            expected: true,
          },
        ],
      },
    },
    {
      id: 'js-shard-arrays',
      worldId: 'js-foundry',
      title: 'Charge the Shard Vault',
      summary: 'Add up every energy shard in a list.',
      objective: 'Write sumShards(shards) and pass all test cases.',
      skillIds: ['js-arrays'],
      npcId: 'npc-mira',
      marker: [-3.5, -8.0],
      difficulty: 'beginner',
      estimatedMinutes: 15,
      xpReward: 160,
      dialogue: {
        offer:
          'The vault holds a list of shards. Some are negative. Sum them all: an empty vault has zero energy.',
        inProgress: 'The vault flickers. Check empty arrays and negative shards.',
        completed: 'Every shard is counted. The vault glows brighter than before.',
      },
      challenge: {
        id: 'ch-shard-sum',
        language: 'javascript',
        title: 'Total Shard Energy',
        description:
          'Each shard in the array holds an energy value. Positive shards add energy and negative shards drain it. Return the total of all shards. An empty array has a total of 0.',
        objective: 'Return the sum of every number in the shards array.',
        instructions: [
          'Create a total variable and start it at 0.',
          'Visit each shard with a for...of loop.',
          'Return the total after the loop ends.',
        ],
        hints: [
          'let total = 0; is a good start.',
          'for (const shard of shards) visits each value in order.',
          'Add each shard with total += shard, then return total outside the loop.',
        ],
        starterCode: `// Return the total energy of all shards in the array.
// An empty array has a total of 0. Negative shards reduce the total.
function sumShards(shards) {
  // TODO: loop over the shards and add them up.
  return 0;
}`,
        entryPoint: 'sumShards',
        tests: [
          { id: 't1', description: 'Three positive shards', input: [[1, 2, 3]], expected: 6 },
          { id: 't2', description: 'Empty vault', input: [[]], expected: 0 },
          {
            id: 't3',
            description: 'Negative shards drain energy',
            input: [[10, -2, 4]],
            expected: 12,
          },
          { id: 't4', description: 'Single shard', input: [[5]], expected: 5 },
        ],
      },
    },
  ],
  source: 'preset',
  createdAt: '2026-12-31T00:00:00.000Z',
});
