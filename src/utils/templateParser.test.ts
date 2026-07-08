/**
 * Test file for template parser
 * This file contains test cases for various template formats
 */

import {
  parseMultiLine,
  validateRecords,
  extractFields,
  isMultiLineTemplate,
} from './templateParser';

// Test data
const chineseRiddleData = `#0001 二三四五六七八九  答案: 缺衣少食
#0002 十五个吊桶打水  答案: 七上八下
#0003 一口吃掉牛尾巴  答案: 告`;

const csvData = `什么是世界上最大的动物?,蓝鲸
什么东西越洗越脏?,水
什么东西有头没有尾?,石头`;

const tsvData = `什么是世界上最大的动物?\t蓝鲸
什么东西越洗越脏?\t水
什么东西有头没有尾?\t石头`;

const pipeData = `什么是世界上最大的动物?|蓝鲸|动物
什么东西越洗越脏?|水|生活
什么东西有头没有尾?|石头|谜语`;

const multiLineData = `Question: 二三四五六七八九
Answer: 缺衣少食
Question: 十五个吊桶打水
Answer: 七上八下
Question: 一口吃掉牛尾巴
Answer: 告`;

const quizData = `Question: 世界上最大的动物是什么?
A. 大象
B. 蓝鲸
C. 恐龙
D. 鲨鱼
Answer: B
Question: 什么东西越洗越脏?
A. 衣服
B. 水
C. 手
D. 脸
Answer: B`;

// Test functions
export function runTests() {
  console.log('=== Template Parser Tests ===\n');

  // Test 1: Chinese Riddle Format
  console.log('Test 1: Chinese Riddle Format');
  const chineseTemplate = '#{number} {question} 答案: {answer}';
  const chineseResult = parseMultiLine(chineseRiddleData, chineseTemplate);
  console.log('Success:', chineseResult.successCount);
  console.log('Failed:', chineseResult.failureCount);
  console.log('First record:', chineseResult.records[0]);
  console.log();

  // Test 2: CSV Format
  console.log('Test 2: CSV Format');
  const csvTemplate = '{question},{answer}';
  const csvResult = parseMultiLine(csvData, csvTemplate);
  console.log('Success:', csvResult.successCount);
  console.log('Failed:', csvResult.failureCount);
  console.log('First record:', csvResult.records[0]);
  console.log();

  // Test 3: TSV Format
  console.log('Test 3: TSV Format');
  const tsvTemplate = '{question}\t{answer}';
  const tsvResult = parseMultiLine(tsvData, tsvTemplate);
  console.log('Success:', tsvResult.successCount);
  console.log('Failed:', tsvResult.failureCount);
  console.log('First record:', tsvResult.records[0]);
  console.log();

  // Test 4: Pipe-separated Format
  console.log('Test 4: Pipe-separated Format');
  const pipeTemplate = '{question}|{answer}|{category}';
  const pipeResult = parseMultiLine(pipeData, pipeTemplate);
  console.log('Success:', pipeResult.successCount);
  console.log('Failed:', pipeResult.failureCount);
  console.log('First record:', pipeResult.records[0]);
  console.log();

  // Test 5: Multi-line Format
  console.log('Test 5: Multi-line Format');
  const multiLineTemplate = 'Question: {question}\nAnswer: {answer}';
  const multiLineResult = parseMultiLine(multiLineData, multiLineTemplate);
  console.log('Success:', multiLineResult.successCount);
  console.log('Failed:', multiLineResult.failureCount);
  console.log('First record:', multiLineResult.records[0]);
  console.log();

  // Test 6: Quiz Format
  console.log('Test 6: Quiz Format');
  const quizTemplate = 'Question: {question}\nA. {A}\nB. {B}\nC. {C}\nD. {D}\nAnswer: {answer}';
  const quizResult = parseMultiLine(quizData, quizTemplate);
  console.log('Success:', quizResult.successCount);
  console.log('Failed:', quizResult.failureCount);
  console.log('First record:', quizResult.records[0]);
  console.log();

  // Test 7: Validation
  console.log('Test 7: Validation');
  const validation = validateRecords(csvResult.records, ['question', 'answer']);
  console.log('Valid:', validation.isValid);
  console.log('Errors:', validation.errors);
  console.log('Warnings:', validation.warnings);
  console.log();

  // Test 8: Extract Fields
  console.log('Test 8: Extract Fields');
  const fields = extractFields(chineseTemplate);
  console.log('Fields:', fields);
  console.log();

  // Test 9: Is Multi-line
  console.log('Test 9: Is Multi-line');
  console.log('Chinese template is multi-line:', isMultiLineTemplate(chineseTemplate));
  console.log('Multi-line template is multi-line:', isMultiLineTemplate(multiLineTemplate));
  console.log();

  console.log('=== Tests Complete ===');
}

// Run tests if this file is executed directly
if (typeof window === 'undefined') {
  runTests();
}
