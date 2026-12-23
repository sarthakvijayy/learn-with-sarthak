// Starter quiz content. Add more quizzes here and run `npm run seed`.
module.exports = [
  {
    slug: 'inflation-basics',
    title: 'Inflation Quick Quiz',
    subject: 'Economy',
    category: 'govt',
    secondsPerQuestion: 30,
    xpPerCorrect: 20,
    completionBonusXp: 10,
    questions: [
      {
        question: 'A cup of chai goes from ₹10 to ₹12. By what percentage did the price rise?',
        options: ['10%', '20%', '12%', '2%'],
        answerIndex: 1,
        hint: 'Close, but the price rose by ₹2, not 2%. Always compare the increase with the original price.',
        explanation: 'Percentage increase = (increase ÷ original price) × 100 = (2 ÷ 10) × 100 = 20%.',
        subtopic: 'Percentage & Ratio',
      },
      {
        question: 'Which index is mainly used to measure retail inflation in India?',
        options: ['WPI', 'CPI', 'GDP', 'Sensex'],
        answerIndex: 1,
        hint: 'The Sensex tracks the stock market, not the prices of everyday goods.',
        explanation: 'The RBI’s inflation target is based on the CPI (Consumer Price Index), which tracks the prices of goods and services a typical household buys.',
        subtopic: 'Inflation Measurement',
      },
      {
        question: 'What is the RBI’s inflation target?',
        options: ['2% (±1%)', '4% (±2%)', '6% fixed', '10% (±2%)'],
        answerIndex: 1,
        hint: 'Almost! An easy way to remember it: a 4% target with 2% room on either side.',
        explanation: 'Under flexible inflation targeting, the RBI aims for 4% CPI inflation within a band of 2% to 6%.',
        subtopic: 'Monetary Policy',
      },
      {
        question: 'What does the RBI usually do to control high inflation?',
        options: ['Cuts the repo rate', 'Raises the repo rate', 'Prints more money', 'Removes GST'],
        answerIndex: 1,
        hint: 'Printing more money would push prices even higher — the opposite of what we want.',
        explanation: 'A higher repo rate makes loans costlier, people spend less, demand falls and prices come under control.',
        subtopic: 'Monetary Policy',
      },
      {
        question: 'Petrol prices rise, and vegetables become costlier too. What type of inflation is this?',
        options: ['Demand-pull', 'Cost-push', 'Deflation', 'Stagflation'],
        answerIndex: 1,
        hint: 'Deflation means falling prices — but here, vegetable prices went up.',
        explanation: 'When production or transport costs rise and sellers pass them on to customers, it’s called cost-push inflation.',
        subtopic: 'Types of Inflation',
      },
    ],
  },
];
