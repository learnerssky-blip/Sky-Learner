# SKY-LEARNER — For Next Gen Pilots

An independent aviation learning platform for aspiring pilots, beginning with DGCA CPL ground-school subjects.

## Current website
- Responsive landing page in SKY-LEARNER's deep navy and gold identity.
- Learning Hub at `courses.html`, linked from the homepage.
- Course roadmaps for all five DGCA CPL theory subjects: Air Navigation, Aviation Meteorology, Air Regulations, Technical General and Technical Specific.
- Aircraft-specific learning path beginning with Cessna 152.
- SPL and supplementary pilot-foundation resources.
- Searchable/filterable course catalogue.
- Introductory module reader and local lesson-completion progress.
- Chapter-wise question banks with shuffled practice, explanations, scoring and saved chapter accuracy.
- Air Regulations: 941 original practice questions across 23 chapter banks.
- Air Navigation: 1,170 original practice questions across 30 chapter banks, plus a separate 20-question mid-course checkpoint.
- Meteorology chapter lessons and question-bank resources.
- Homepage sample quiz and randomised five-question mock.

## Development status and planned work
SKY-LEARNER is an actively developed independent learning platform. Air Regulations currently provides 23 chapter-aligned lessons and 941 original practice questions. Air Navigation provides a 30-chapter study path with 1,170 original chapter-bank questions and a separate 20-question mid-course checkpoint. Meteorology learning and practice resources are also available. Other subjects and advanced platform features remain in development. Questions and lessons are independently authored study aids, not official DGCA papers or reproduced textbook content. Planned next milestones include:
1. Continue technical review and expand remaining subjects with syllabus-mapped lessons, diagrams, worked examples and chapter-level explanations.
2. Build original, reviewed question banks with explanations, difficulty tags and topic filters.
3. Add configurable mock exams, timed mode, scoring, answer review and performance analytics.
4. Add secure student accounts, cloud-saved progress and a student dashboard using a real backend.
5. Add an admin content workflow and test the complete experience on mobile and desktop.

## Progress storage
The current Learning Hub stores completed lesson markers in the browser's local storage on that device. It does not yet provide accounts, cloud sync or cross-device progress.

## Run locally
Open `index.html` in a modern browser. The Learning Hub is `courses.html`. No build step or dependencies are required.

## Publish
The static site is configured for GitHub Pages deployment from the `main` branch. Changes on development branches are not live until merged into `main`.

## Important
SKY-LEARNER is an independent educational resource and is not affiliated with DGCA or any flying school. Verify regulatory information against current official DGCA publications and operational information against current approved documents. For aircraft-specific study, use the current approved POH/AFM and supplements for the exact aircraft.
