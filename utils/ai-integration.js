async function checkPromptAPI() {
  try {
    if (!window.ai || !window.ai.languageModel) {
      return false;
    }
    const availability = await window.ai.languageModel.availability();
    return availability === 'available' || availability === 'downloadable';
  } catch (error) {
    console.error('Prompt API check failed:', error);
    return false;
  }
}

async function checkWriterAPI() {
  try {
    if (!window.ai || !window.ai.writer) {
      return false;
    }
    const availability = await window.ai.writer.availability();
    return availability === 'available' || availability === 'downloadable';
  } catch (error) {
    console.error('Writer API check failed:', error);
    return false;
  }
}

async function checkRewriterAPI() {
  try {
    if (!window.ai || !window.ai.rewriter) {
      return false;
    }
    const availability = await window.ai.rewriter.availability();
    return availability === 'available' || availability === 'downloadable';
  } catch (error) {
    console.error('Rewriter API check failed:', error);
    return false;
  }
}

async function promptAI(prompt, options = {}) {
  try {
    if (!window.ai || !window.ai.languageModel) {
      throw new Error('Prompt API not available. Please ensure Chrome 138+ and AI features are enabled.');
    }

    const availability = await window.ai.languageModel.availability();
    
    if (availability === 'unavailable') {
      throw new Error('AI model not available on this device');
    }

    if (availability === 'downloadable') {
      throw new Error('AI model needs to be downloaded. Please download it from chrome://components');
    }

    const session = await window.ai.languageModel.create({
      systemPrompt: options.systemPrompt || 'You are a helpful UI/UX design expert providing actionable feedback.',
      temperature: options.temperature || 0.7,
      topK: options.topK || 3
    });

    const result = await session.prompt(prompt);
    session.destroy();
    
    return result;
  } catch (error) {
    console.error('Prompt AI failed:', error);
    throw new Error(`AI generation failed: ${error.message}`);
  }
}

async function writeWithAI(prompt, sharedContext = '') {
  try {
    if (!window.ai || !window.ai.writer) {
      throw new Error('Writer API not available. Enable it at chrome://flags/#writer-api-for-gemini-nano');
    }

    const availability = await window.ai.writer.availability();
    
    if (availability === 'unavailable') {
      return await promptAI(prompt);
    }

    const writer = await window.ai.writer.create({
      sharedContext: sharedContext || 'You are a creative UI designer generating design suggestions'
    });

    const result = await writer.write(prompt);
    writer.destroy();
    
    return result;
  } catch (error) {
    console.error('Writer API failed, falling back to Prompt API:', error);
    return await promptAI(prompt);
  }
}

async function rewriteWithAI(text, tone = 'as-is', length = 'as-is', sharedContext = '') {
  try {
    if (!window.ai || !window.ai.rewriter) {
      throw new Error('Rewriter API not available. Enable it at chrome://flags/#rewriter-api-for-gemini-nano');
    }

    const availability = await window.ai.rewriter.availability();
    
    if (availability === 'unavailable') {
      const prompt = `Rewrite this with tone: ${tone}, length: ${length}\n\n${text}`;
      return await promptAI(prompt);
    }

    const rewriter = await window.ai.rewriter.create({
      sharedContext: sharedContext || 'You help improve CSS and design suggestions',
      tone: tone,
      length: length
    });

    const result = await rewriter.rewrite(text);
    rewriter.destroy();
    
    return result;
  } catch (error) {
    console.error('Rewriter API failed, falling back to Prompt API:', error);
    const prompt = `Rewrite this with tone: ${tone}, length: ${length}\n\n${text}`;
    return await promptAI(prompt);
  }
}
