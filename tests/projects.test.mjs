import { describe, test } from 'node:test';
import assert from 'assert/strict';

// Mock localStorage for Node.js environment
global.localStorage = {
  data: {},
  getItem(key) { return this.data[key] || null; },
  setItem(key, val) { this.data[key] = String(val); },
  removeItem(key) { delete this.data[key]; },
  clear() { this.data = {}; }
};

// Import modules after localStorage mock
const { renderProjectView, saveProjectState, loadProjectState, addProjectFile, deleteProjectFile, runProjectTests } = await import('../app/modules/projects.js');

describe('Project Rendering', () => {
  test('renders project HTML with milestone checklist', () => {
    const project = {
      id: 'test-project',
      title: 'Build a To-Do List',
      description: 'Create a working to-do application',
      milestones: [
        { id: 'm1', title: 'Set up HTML structure', completed: false },
        { id: 'm2', title: 'Add task creation', completed: false }
      ],
      files: [
        { name: 'index.html', language: 'html', content: '' },
        { name: 'app.js', language: 'javascript', content: '' }
      ]
    };
    
    const html = renderProjectView(project);
    assert(html.includes('project-milestone-m1'), 'Should render milestone checkboxes');
    assert(html.includes('Build a To-Do List'), 'Should include project title');
    assert(html.includes('file-tab'), 'Should render file tabs');
  });

  test('renders file tabs for all project files', () => {
    const project = {
      id: 'multi-file',
      title: 'Test',
      files: [
        { name: 'index.html', language: 'html', content: '' },
        { name: 'style.css', language: 'css', content: '' },
        { name: 'app.js', language: 'javascript', content: '' }
      ],
      milestones: []
    };
    
    const html = renderProjectView(project);
    assert(html.includes('index.html'), 'Should show index.html tab');
    assert(html.includes('style.css'), 'Should show style.css tab');
    assert(html.includes('app.js'), 'Should show app.js tab');
  });

  test('renders code editor for active file', () => {
    const project = {
      id: 'editor-test',
      title: 'Test',
      files: [{ name: 'main.js', language: 'javascript', content: 'console.log("test")' }],
      milestones: [],
      activeFile: 'main.js'
    };
    
    const html = renderProjectView(project);
    assert(html.includes('<textarea'), 'Should include editor textarea');
    assert(html.includes('project-editor'), 'Should have editor ID');
  });

  test('renders AI prompt templates button', () => {
    const project = { id: 'p1', title: 'Test', files: [], milestones: [] };
    const html = renderProjectView(project);
    assert(html.includes('AI Guidance'), 'Should show AI guidance button');
  });
});

describe('Project File Management', () => {
  test('addProjectFile adds new file to project', () => {
    const project = {
      id: 'file-add-test',
      files: [{ name: 'index.html', language: 'html', content: '' }]
    };
    
    addProjectFile(project, 'style.css', 'css');
    assert.strictEqual(project.files.length, 2, 'Should have 2 files');
    assert.strictEqual(project.files[1].name, 'style.css', 'Should add file with correct name');
    assert.strictEqual(project.files[1].language, 'css', 'Should set language');
  });

  test('deleteProjectFile removes file from project', () => {
    const project = {
      id: 'file-delete-test',
      files: [
        { name: 'index.html', language: 'html', content: '' },
        { name: 'temp.js', language: 'javascript', content: '' }
      ]
    };
    
    deleteProjectFile(project, 'temp.js');
    assert.strictEqual(project.files.length, 1, 'Should have 1 file remaining');
    assert.strictEqual(project.files[0].name, 'index.html', 'Should keep index.html');
  });

  test('deleteProjectFile does not remove last file', () => {
    const project = {
      id: 'last-file-test',
      files: [{ name: 'index.html', language: 'html', content: '' }]
    };
    
    deleteProjectFile(project, 'index.html');
    assert.strictEqual(project.files.length, 1, 'Should still have 1 file');
  });
});

describe('Project State Persistence', () => {
  test('saveProjectState stores to localStorage', () => {
    localStorage.clear();
    const project = {
      id: 'persist-test',
      files: [{ name: 'main.js', language: 'javascript', content: 'const x = 1;' }],
      milestones: [{ id: 'm1', title: 'First step', completed: true }]
    };
    
    saveProjectState(project);
    const stored = localStorage.getItem('grove-project-persist-test');
    assert(stored, 'Should store project data');
    assert(stored.includes('const x = 1'), 'Should preserve file content');
    assert(stored.includes('First step'), 'Should preserve milestones');
  });

  test('loadProjectState retrieves from localStorage', () => {
    localStorage.clear();
    const original = {
      id: 'load-test',
      files: [{ name: 'app.js', language: 'javascript', content: 'function test() {}' }],
      milestones: [{ id: 'm2', title: 'Build UI', completed: false }]
    };
    
    saveProjectState(original);
    const loaded = loadProjectState('load-test');
    
    assert.strictEqual(loaded.id, 'load-test', 'Should restore ID');
    assert.strictEqual(loaded.files[0].content, 'function test() {}', 'Should restore file content');
    assert.strictEqual(loaded.milestones[0].title, 'Build UI', 'Should restore milestones');
  });

  test('loadProjectState returns null for non-existent project', () => {
    localStorage.clear();
    const loaded = loadProjectState('does-not-exist');
    assert.strictEqual(loaded, null, 'Should return null');
  });
});

describe('Milestone Tracking', () => {
  test('toggles milestone completion', () => {
    const project = {
      id: 'milestone-test',
      milestones: [
        { id: 'm1', title: 'Setup', completed: false },
        { id: 'm2', title: 'Build', completed: false }
      ]
    };
    
    // Simulate toggling milestone m1
    const milestone = project.milestones.find(m => m.id === 'm1');
    milestone.completed = !milestone.completed;
    
    assert.strictEqual(milestone.completed, true, 'Should mark as completed');
  });

  test('calculates project progress from milestones', () => {
    const project = {
      milestones: [
        { id: 'm1', completed: true },
        { id: 'm2', completed: true },
        { id: 'm3', completed: false },
        { id: 'm4', completed: false }
      ]
    };
    
    const completed = project.milestones.filter(m => m.completed).length;
    const total = project.milestones.length;
    const progress = Math.round((completed / total) * 100);
    
    assert.strictEqual(progress, 50, 'Should calculate 50% progress');
  });
});
