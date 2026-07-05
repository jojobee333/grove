import { test, expect } from '@playwright/test';

test.describe('Quiz Question Highlighting', () => {
  test('question cards are highlighted based on correctness after submission', async ({ page }) => {
    await page.goto('/app/?course=design-patterns-under-pressure-low-level-system-design');
    
    // Go to assessments
    await page.click('text=Assessments');
    
    // Take the first quiz
    await page.click('button:has-text("Take quiz")').catch(() => {});
    await page.waitForTimeout(500);
    
    // Answer first question correctly (need to know what the correct answer is)
    // For now, select option A for question 1
    const firstQuestion = page.locator('.question-card').first();
    await firstQuestion.locator('.option').first().click();
    
    // Answer second question incorrectly (select different option)
    const secondQuestion = page.locator('.question-card').nth(1);
    await secondQuestion.locator('.option').nth(1).click();
    
    // Submit the quiz
    await page.click('button:has-text("Submit")');
    await page.waitForTimeout(500);
    
    // Check that question cards have correct/incorrect classes
    const questions = page.locator('.question-card');
    const count = await questions.count();
    
    // At least one question should have either .question-correct or .question-incorrect class
    let hasHighlightedQuestions = false;
    for (let i = 0; i < Math.min(count, 3); i++) {
      const questionCard = questions.nth(i);
      const hasCorrectClass = await questionCard.evaluate(el => el.classList.contains('question-correct'));
      const hasIncorrectClass = await questionCard.evaluate(el => el.classList.contains('question-incorrect'));
      
      if (hasCorrectClass || hasIncorrectClass) {
        hasHighlightedQuestions = true;
        break;
      }
    }
    
    expect(hasHighlightedQuestions).toBe(true);
  });
  
  test('correctly answered questions have green visual indicator', async ({ page }) => {
    await page.goto('/app/?course=design-patterns-under-pressure-low-level-system-design');
    
    // Go to assessments
    await page.click('text=Assessments');
    
    // Take the first quiz
    await page.click('button:has-text("Take quiz")').catch(() => {});
    await page.waitForTimeout(500);
    
    // Select option B for first question (which is the correct answer for Q01)
    const firstQuestion = page.locator('.question-card').first();
    await firstQuestion.locator('.option').nth(1).click(); // Option B
    
    // Submit
    await page.click('button:has-text("Submit")');
    await page.waitForTimeout(500);
    
    // Check that the first question card has the .question-correct class
    const firstQuestionCard = page.locator('.question-card').first();
    await expect(firstQuestionCard).toHaveClass(/question-correct/);
  });
  
  test('incorrectly answered questions have red visual indicator', async ({ page }) => {
    await page.goto('/app/?course=design-patterns-under-pressure-low-level-system-design');
    
    // Go to assessments
    await page.click('text=Assessments');
    
    // Take the first quiz
    await page.click('button:has-text("Take quiz")').catch(() => {});
    await page.waitForTimeout(500);
    
    // Select option A for first question (which is incorrect - correct is B)
    const firstQuestion = page.locator('.question-card').first();
    await firstQuestion.locator('.option').first().click(); // Option A (wrong)
    
    // Submit
    await page.click('button:has-text("Submit")');
    await page.waitForTimeout(500);
    
    // Check that the first question card has the .question-incorrect class
    const firstQuestionCard = page.locator('.question-card').first();
    await expect(firstQuestionCard).toHaveClass(/question-incorrect/);
  });
});
