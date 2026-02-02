// Lead Form Handler
document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('leadForm');
  const problemTextarea = document.getElementById('problem');
  const charCount = document.getElementById('charCount');
  const submitBtn = document.getElementById('submitBtn');
  const resultCard = document.getElementById('result');

  // Character counter for problem description
  if (problemTextarea && charCount) {
    problemTextarea.addEventListener('input', function() {
      charCount.textContent = this.value.length;
    });
  }

  // Form submission
  if (form) {
    form.addEventListener('submit', async function(e) {
      e.preventDefault();

      // Show loading state
      submitBtn.disabled = true;
      submitBtn.querySelector('.btn-text').style.display = 'none';
      submitBtn.querySelector('.btn-loading').style.display = 'inline';

      try {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        const response = await fetch('/api/leads', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {
          displayResult(result.lead);
        } else {
          alert('Error: ' + result.error);
        }
      } catch (error) {
        console.error('Submission error:', error);
        alert('Failed to submit lead. Please try again.');
      } finally {
        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').style.display = 'inline';
        submitBtn.querySelector('.btn-loading').style.display = 'none';
      }
    });
  }

  function displayResult(lead) {
    const score = lead.score;

    // Update overall score
    document.getElementById('overallScore').textContent = score.overallScore;

    // Update status with appropriate class
    const statusEl = document.getElementById('scoreStatus');
    statusEl.textContent = score.status;
    statusEl.className = 'score-status ' + score.status.toLowerCase();

    // Update individual scores and bars
    updateScoreBar('budget', score.budgetFit, 25);
    updateScoreBar('timeline', score.timelineUrgency, 25);
    updateScoreBar('problem', score.problemMatch, 25);
    updateScoreBar('authority', score.authorityScore, 25);

    // Update reasoning
    document.getElementById('reasoning').textContent = score.reasoning;

    // Show result card
    resultCard.style.display = 'block';

    // Hide form
    form.style.display = 'none';

    // Scroll to result
    resultCard.scrollIntoView({ behavior: 'smooth' });
  }

  function updateScoreBar(name, value, max) {
    const percentage = (value / max) * 100;
    document.getElementById(name + 'Score').textContent = value;
    document.getElementById(name + 'Bar').style.width = percentage + '%';
  }
});

// Reset form and show it again
function resetForm() {
  const form = document.getElementById('leadForm');
  const resultCard = document.getElementById('result');

  form.reset();
  form.style.display = 'block';
  resultCard.style.display = 'none';

  // Reset character counter
  const charCount = document.getElementById('charCount');
  if (charCount) {
    charCount.textContent = '0';
  }

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
