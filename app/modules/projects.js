// ── GUIDED PROJECT MODE MODULE ──────────────────────────────────────
// Multi-file coding projects with milestone tracking and AI guidance

import { getJSON, setJSON } from './storage.js';

/**
 * Renders the complete project view HTML
 * @param {Object} project - Project object with id, title, description, files, milestones
 * @returns {string} HTML string
 */
export function renderProjectView(project) {
  const activeFile = project.files.find(f => f.name === project.activeFile) || project.files[0];
  const completedMilestones = project.milestones.filter(m => m.completed).length;
  const progress = project.milestones.length > 0 
    ? Math.round((completedMilestones / project.milestones.length) * 100) 
    : 0;

  return `
    <div class="project-container">
      <div class="project-header">
        <h1>${project.title}</h1>
        <p class="project-description">${project.description || ''}</p>
        <div class="project-progress">
          <span>Progress: ${progress}% (${completedMilestones}/${project.milestones.length} milestones)</span>
        </div>
      </div>

      <div class="project-body">
        <aside class="project-milestones">
          <h3>Milestones</h3>
          ${project.milestones.map(m => `
            <label class="milestone-item">
              <input 
                type="checkbox" 
                id="project-milestone-${m.id}" 
                ${m.completed ? 'checked' : ''} 
                onchange="toggleMilestone('${project.id}', '${m.id}')"
              >
              <span>${m.title}</span>
            </label>
          `).join('')}
          
          <button class="btn-secondary" onclick="showAIGuidance('${project.id}')">
            🤖 AI Guidance
          </button>
        </aside>

        <div class="project-workspace">
          <div class="project-file-tabs">
            ${project.files.map(f => `
              <button 
                class="file-tab ${f.name === activeFile?.name ? 'active' : ''}" 
                onclick="switchProjectFile('${project.id}', '${f.name}')"
              >
                ${f.name}
              </button>
            `).join('')}
            <button class="file-tab-add" onclick="promptAddFile('${project.id}')">+ Add File</button>
          </div>

          <textarea 
            id="project-editor" 
            class="project-editor" 
            data-language="${activeFile?.language || 'javascript'}"
            placeholder="Write your code here..."
          >${activeFile?.content || ''}</textarea>

          <div class="project-actions">
            <button class="btn-primary" onclick="runProjectCode('${project.id}')">
              ▶ Run Code
            </button>
            <button class="btn-secondary" onclick="runProjectTests('${project.id}')">
              ✓ Run Tests
            </button>
            <button class="btn-secondary" onclick="exportProject('${project.id}')">
              📦 Export Project
            </button>
          </div>

          <div id="project-output" class="project-output"></div>
        </div>
      </div>
    </div>
  `;
}

/**
 * Adds a new file to the project
 * @param {Object} project - Project object
 * @param {string} fileName - Name of the file
 * @param {string} language - Programming language
 */
export function addProjectFile(project, fileName, language = 'javascript') {
  project.files.push({
    name: fileName,
    language,
    content: ''
  });
}

/**
 * Deletes a file from the project (keeps at least one file)
 * @param {Object} project - Project object
 * @param {string} fileName - Name of the file to delete
 */
export function deleteProjectFile(project, fileName) {
  if (project.files.length <= 1) {
    return; // Don't delete the last file
  }
  project.files = project.files.filter(f => f.name !== fileName);
}

/**
 * Saves project state to localStorage
 * @param {Object} project - Project object
 */
export function saveProjectState(project) {
  setJSON(`grove-project-${project.id}`, project);
}

/**
 * Loads project state from localStorage
 * @param {string} projectId - Project ID
 * @returns {Object|null} Project object or null if not found
 */
export function loadProjectState(projectId) {
  return getJSON(`grove-project-${projectId}`);
}

/**
 * Runs tests for the current project
 * @param {Object} project - Project object
 * @returns {Object} Test results { passed: number, failed: number, errors: Array }
 */
export function runProjectTests(project) {
  // Stub implementation - to be expanded
  return {
    passed: 0,
    failed: 0,
    errors: []
  };
}
