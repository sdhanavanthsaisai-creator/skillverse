-- ===========================================================================
-- SkillVerse · reference data seed
-- Mirrors packages/shared/src/constants/{skills,careers}.ts.
-- Safe to run again: rows are upserted by id.
-- ===========================================================================

insert into public.skills
  (id, name, description, category, language, difficulty, estimated_hours, prerequisites, objectives, mission_ids, world_id)
values
  ('git-workflow', 'Git & Team Workflow', 'Track work with Git branches, commits and pull requests.', 'career', null, 'beginner', 4, '{}',
   array['Create branches and clear commits', 'Open a pull request and respond to review', 'Keep secrets out of version control'], '{}', null),
  ('python-basics', 'Python Foundations', 'Write clean Python with variables, control flow and functions.', 'language', 'python', 'beginner', 12, '{}',
   array['Use variables, strings and numbers', 'Write functions with clear return values', 'Solve small problems with loops and conditions'], '{}', null),
  ('java-basics', 'Java Foundations', 'Learn Java syntax, types and object-oriented basics.', 'language', 'java', 'beginner', 14, '{}',
   array['Compile and run a Java class', 'Use methods, conditionals and loops', 'Store data in arrays and lists'], '{}', null),
  ('c-basics', 'C Foundations', 'Understand memory, pointers and procedural programming in C.', 'systems', 'c', 'beginner', 10, '{}',
   array['Use variables, loops and functions in C', 'Work with arrays and pointers', 'Understand stack memory and basic structs'], '{}', null),
  ('html-css', 'HTML & CSS', 'Build accessible, responsive layouts for the web.', 'web', 'html-css', 'beginner', 8, '{}',
   array['Structure pages with semantic HTML', 'Style layouts with Flexbox and Grid', 'Make pages responsive on every screen'], '{}', null),
  ('js-basics', 'JavaScript Foundations', 'Use variables, strings, numbers and return values.', 'language', 'javascript', 'beginner', 10, '{}',
   array['Store and transform values in variables', 'Write template strings with expressions', 'Return values from functions'],
   array['js-beacon-basics'], 'js-foundry'),
  ('js-functions', 'Functions & Logic', 'Break problems into functions and combine boolean logic.', 'language', 'javascript', 'beginner', 10, '{js-basics}',
   array['Define functions with parameters and defaults', 'Combine conditions with && and ||', 'Test every branch of your logic'],
   array['js-gate-functions'], 'js-foundry'),
  ('js-arrays', 'Arrays & Loops', 'Process lists of data with loops and array methods.', 'language', 'javascript', 'beginner', 10, '{js-functions}',
   array['Iterate over arrays with for loops', 'Accumulate results in an accumulator', 'Handle empty arrays safely'],
   array['js-shard-arrays'], 'js-foundry'),
  ('sql-basics', 'SQL Foundations', 'Query and shape data with SELECT, JOIN and aggregates.', 'language', 'sql', 'beginner', 8, '{}',
   array['Write SELECT queries with filters', 'Join related tables', 'Summarize data with GROUP BY'], '{}', null),
  ('python-oop', 'Python OOP & Modules', 'Organize Python programs with classes, modules and type hints.', 'language', 'python', 'intermediate', 10, '{python-basics}',
   array['Model problems with classes', 'Split code into reusable modules', 'Add type hints to public functions'], '{}', null),
  ('cpp-basics', 'C++ Foundations', 'Use C++ classes, the STL and references safely.', 'systems', 'c++', 'beginner', 12, '{c-basics}',
   array['Use classes and constructors', 'Use vectors and maps from the STL', 'Pass values by reference'], '{}', null),
  ('dsa-complexity', 'Big-O & Problem Solving', 'Estimate time and space cost before you write code.', 'core', null, 'intermediate', 8, '{js-basics}',
   array['Read Big-O notation', 'Compare loop and nested-loop costs', 'Choose the right data structure for a problem'], '{}', null),
  ('dsa-arrays-hashing', 'Arrays & Hash Maps', 'Solve lookup problems in one pass with hash maps.', 'core', null, 'intermediate', 12, '{dsa-complexity}',
   array['Trade memory for speed with a hash map', 'Solve the Two Sum pattern in O(n)', 'Explain why one pass is enough'],
   array['dsa-two-sum'], 'dsa-citadel'),
  ('dsa-strings', 'String Patterns', 'Use two pointers to compare and transform strings.', 'core', null, 'intermediate', 8, '{dsa-complexity}',
   array['Use two pointers from both ends', 'Normalize text before comparing', 'Explain O(n) string scans'],
   array['dsa-palindrome'], 'dsa-citadel'),
  ('dsa-binary-search', 'Binary Search', 'Find values in sorted data by halving the search space.', 'core', null, 'intermediate', 8, '{dsa-complexity,dsa-arrays-hashing}',
   array['Maintain low and high pointers', 'Avoid infinite loops in search', 'Return -1 for missing values'],
   array['dsa-binary-search'], 'dsa-citadel'),
  ('fullstack-nextjs', 'Full-Stack with Next.js', 'Build full-stack apps with App Router, APIs and a database.', 'web', null, 'intermediate', 20, '{html-css,js-arrays,sql-basics}',
   array['Build server and client components', 'Design REST route handlers', 'Model data in a relational database'], '{}', null),
  ('ai-ml-basics', 'AI & Machine Learning Foundations', 'Understand models, data splits, evaluation and prompting.', 'data-ai', null, 'intermediate', 20, '{python-basics,dsa-complexity}',
   array['Explain supervised learning basics', 'Evaluate a model with the right metrics', 'Integrate an LLM API safely from a server'], '{}', null),
  ('java-dsa', 'DSA in Java', 'Implement core data structures with Java collections.', 'core', 'java', 'intermediate', 16, '{java-basics,dsa-complexity}',
   array['Use ArrayList, HashMap and HashSet', 'Write recursive solutions in Java', 'Analyze time and space cost'], '{}', null)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  category = excluded.category,
  language = excluded.language,
  difficulty = excluded.difficulty,
  estimated_hours = excluded.estimated_hours,
  prerequisites = excluded.prerequisites,
  objectives = excluded.objectives,
  mission_ids = excluded.mission_ids,
  world_id = excluded.world_id;

insert into public.careers
  (id, title, description, icon, accent, target_roles, salary_min_lpa, salary_max_lpa, required_skill_ids)
values
  ('ai-engineer', 'AI / ML Engineer', 'Build and ship machine learning systems and AI-powered products.', 'bot', '#00D6C9',
   array['AI Engineer', 'ML Engineer', 'Applied Scientist'], 8, 45,
   array['python-basics', 'python-oop', 'dsa-complexity', 'dsa-arrays-hashing', 'ai-ml-basics']),
  ('full-stack-developer', 'Full-Stack Developer', 'Design and ship complete web products from interface to database.', 'layers', '#7057FF',
   array['Full-Stack Developer', 'Product Engineer', 'Web Engineer'], 6, 30,
   array['git-workflow', 'html-css', 'js-basics', 'js-functions', 'js-arrays', 'sql-basics', 'fullstack-nextjs']),
  ('software-engineer', 'Software Engineer', 'Solve problems with strong computer science fundamentals and clean code.', 'code', '#5B8DEF',
   array['Software Engineer', 'SDE', 'Application Developer'], 8, 40,
   array['git-workflow', 'java-basics', 'dsa-complexity', 'dsa-arrays-hashing', 'dsa-strings', 'dsa-binary-search', 'java-dsa']),
  ('data-scientist', 'Data Scientist', 'Turn data into decisions with Python, SQL and machine learning.', 'bar-chart', '#FFB547',
   array['Data Scientist', 'Data Analyst', 'ML Analyst'], 7, 35,
   array['python-basics', 'sql-basics', 'dsa-complexity', 'ai-ml-basics']),
  ('game-developer', 'Game Developer', 'Create interactive 3D games with strong systems and math skills.', 'gamepad', '#E879F9',
   array['Game Programmer', 'Gameplay Engineer', '3D Web Developer'], 5, 28,
   array['c-basics', 'cpp-basics', 'js-basics', 'js-functions', 'dsa-complexity', 'dsa-arrays-hashing']),
  ('backend-engineer', 'Backend Engineer', 'Build reliable APIs, services and data models that scale.', 'server', '#37D67A',
   array['Backend Engineer', 'API Developer', 'Platform Engineer'], 6, 32,
   array['git-workflow', 'java-basics', 'sql-basics', 'dsa-complexity', 'dsa-arrays-hashing', 'java-dsa'])
on conflict (id) do update set
  title = excluded.title,
  description = excluded.description,
  icon = excluded.icon,
  accent = excluded.accent,
  target_roles = excluded.target_roles,
  salary_min_lpa = excluded.salary_min_lpa,
  salary_max_lpa = excluded.salary_max_lpa,
  required_skill_ids = excluded.required_skill_ids;
