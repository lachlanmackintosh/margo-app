/* Glute programme. Same exercises stay in place long enough to progress.
   Videos: woman demonstrating, checked by oEmbed plus thumbnail or frames. */
(function (root) {
  'use strict';

  const EX = {
    'Barbell hip thrust': {
      img: 'Barbell_Hip_Thrust', bw: false, lower: true, step: 2.5,
      setup: 'Bench behind you, bar over your hips with a pad.',
      steps: ['Upper back on the bench, chin tucked.', 'Drive through your heels until your hips are level.', 'Squeeze your glutes, then lower with control.'],
      feel: 'Glutes, not your lower back.',
      video: { id: 'Zp26q4BY5HE', title: 'How To Do a Barbell Hip Thrust', ch: 'Girls Gone Strong | Women\'s Health & Fitness' }
    },
    'Smith machine hip thrust': {
      img: 'Smith_Machine_Hip_Raise', bw: false, lower: true, step: 2.5,
      setup: 'Bench under the Smith bar, pad on the bar.',
      steps: ['Shoulders on the bench, bar in the hip crease.', 'Push through your heels to a flat tabletop.', 'Pause and squeeze, then lower slowly.'],
      feel: 'Glutes.',
      video: { id: 's3N-i46gR8o', title: 'How To: Hip Thrust on Smith Machine', ch: 'Courtneyofitness' }
    },
    'Smith machine squat': {
      img: 'Smith_Machine_Squat', bw: false, lower: true, step: 2.5,
      setup: 'Bar on your upper back, feet a little forward.',
      steps: ['Brace, then sit down between your heels.', 'Go as deep as you can with a tall chest.', 'Push the floor away to stand.'],
      feel: 'Glutes and thighs.',
      video: { id: 'm3tEG33Tdk4', title: 'Smith Machine Squat', ch: 'Women\'s Strength Nation by Holly Perkins' }
    },
    'Leg press (feet high)': {
      img: 'Leg_Press', bw: false, lower: true, step: 5,
      setup: 'Sit back, feet high on the platform.',
      steps: ['Lower until your hips start to tuck.', 'Keep your lower back on the pad.', 'Push through your heels. Do not lock out hard.'],
      feel: 'Glutes and thighs.',
      video: { id: 'n1MQcwTN7YQ', title: 'HOW TO LEG PRESS | Coach Kelly Cues', ch: 'Kelly Matthews' }
    },
    'Romanian deadlift': {
      img: 'Romanian_Deadlift', bw: false, lower: true, step: 2.5,
      setup: 'Bar in front of your thighs, soft knees.',
      steps: ['Push your hips back, bar close to your legs.', 'Stop when your hamstrings feel tight.', 'Squeeze your glutes to stand tall.'],
      feel: 'Hamstrings and glutes.',
      video: { id: 'fKWeeTI8jlQ', title: 'How to Romanian Deadlift Properly (Avoid Back Pain)', ch: 'Sharelle Grant' }
    },
    'DB Romanian deadlift': {
      img: 'Stiff-Legged_Dumbbell_Deadlift', bw: false, lower: true, step: 2,
      setup: 'Dumbbells in front of your thighs.',
      steps: ['Soft knees, hips back, back flat.', 'Lower until you feel a stretch.', 'Stand up by squeezing your glutes.'],
      feel: 'Hamstrings and glutes.',
      video: { id: 'ndfZi5fDaVM', title: 'Dumbbell RDL | Romanian Deadlift Tutorial', ch: 'Lift With Michelle - Exercise Form Tutorials' }
    },
    'Bulgarian split squat': {
      img: 'Split_Squat_with_Dumbbells', bw: false, lower: true, step: 2, each: true,
      setup: 'Rear foot on a bench, front foot well forward.',
      steps: ['Lean a little forward.', 'Sink down until you feel the front glute stretch.', 'Push through the front heel. Finish one leg, then the other.'],
      feel: 'Front-leg glute.',
      video: { id: 'fGySGR5trSQ', title: 'Bulgarian Split Squat', ch: 'Women\'s Strength Nation by Holly Perkins' }
    },
    'DB reverse lunge': {
      img: 'Dumbbell_Rear_Lunge', bw: false, lower: true, step: 2, each: true,
      setup: 'Dumbbells by your sides, stand tall.',
      steps: ['Step back and lower the back knee.', 'Keep a slight forward lean.', 'Push through the front heel to stand. Swap legs.'],
      feel: 'Front-leg glute.',
      video: { id: 'MyqQRJ2lW7Q', title: 'Dumbbell Reverse Lunges (Tutorial + Tips) | Team Evolve', ch: 'Vivian Ngo' }
    },
    'Goblet squat': {
      img: 'Smith_Machine_Squat', bw: false, lower: true, step: 2,
      setup: 'Hold one dumbbell or kettlebell at your chest.',
      steps: ['Feet about shoulder width.', 'Sit down between your heels, chest tall.', 'Stand up by pushing the floor away.'],
      feel: 'Glutes and thighs.',
      video: { id: 'C3b0lvMH0gk', title: 'Goblet Squat - How To Do A Goblet Squat', ch: 'Girls Gone Strong | Women\'s Health & Fitness' }
    },
    'Seated hip abduction': {
      img: 'Thigh_Abductor', bw: false, lower: true, step: 2.5,
      setup: 'Sit tall, or lean forward a little.',
      steps: ['Push your knees out against the pads.', 'Pause for a second.', 'Bring them back slowly.'],
      feel: 'Side of the glutes.',
      video: { id: 'Nw09BzZPyVs', title: 'HOW TO USE THE SEATED ABDUCTION MACHINE | Coach Kelly Cues', ch: 'Kelly Matthews' }
    },
    'Banded seated abduction': {
      img: null, bw: true, lower: true, step: 0,
      setup: 'Sit on a bench, band above the knees.',
      steps: ['Lean forward a little.', 'Push your knees out.', 'Pause, then return slowly.'],
      feel: 'Side of the glutes.',
      video: { id: 'FvuCVHD6Ing', title: 'Band Abduction', ch: 'Women\'s Strength Nation by Holly Perkins' }
    },
    'Cable kickback': {
      img: 'One-Legged_Cable_Kickback', bw: false, lower: true, step: 1, each: true,
      setup: 'Ankle strap on, cable at the bottom.',
      steps: ['Hold the machine, hinge forward a little.', 'Kick back and slightly out.', 'Pause, then return. Do not arch your lower back.'],
      feel: 'Glute of the working leg.',
      video: { id: '8UzzL5thzRg', title: 'Glute | Cable Kickback | Do\'s and Don\'ts', ch: 'Cheyenne Trevatt' }
    },
    'Glute kickback machine': {
      img: 'Glute_Kickback', bw: false, lower: true, step: 2.5, each: true,
      setup: 'Set the pad and hold the handles.',
      steps: ['Push back through your heel.', 'Squeeze at the top.', 'Return slowly. Swap legs.'],
      feel: 'Glute.',
      video: { id: 'GyxxbsnNKLI', title: 'Standing Glute Kickback Machine', ch: 'jennyjeanfitness' }
    },
    '45 degree glute extension': {
      img: 'Hyperextensions_Back_Extensions', bw: true, lower: true, step: 0,
      setup: 'Pad below your hips, toes turned out a little.',
      steps: ['Round your upper back slightly.', 'Lift with your glutes until your body is in one line.', 'Squeeze, then lower slowly.'],
      feel: 'Glutes, not a big lower-back arch.',
      video: { id: 'G6HG5VzJoNc', title: 'Form Tips: How to perform a back extension | Glute Bias 45° Extension Form Tips', ch: 'Alexandra Yaeger' }
    },
    'Cable pull-through': {
      img: 'Pull_Through', bw: false, lower: true, step: 2.5,
      setup: 'Face away from the cable, rope between your legs.',
      steps: ['Hips back, soft knees.', 'Drive your hips forward.', 'Squeeze your glutes at the top.'],
      feel: 'Glutes.',
      video: { id: 'IU-ERkjTKXA', title: 'How to properly perform cable pull through', ch: 'Mia Dales' }
    },
    'Lying leg curl': {
      img: 'Lying_Leg_Curls', bw: false, lower: true, step: 2.5,
      setup: 'Lie face down, pad just above your heels.',
      steps: ['Hips pressed into the bench.', 'Curl your heels toward you.', 'Lower slowly.'],
      feel: 'Back of the thighs.',
      video: { id: 'nWcdlwXzLHI', title: 'HOW TO LYING LEG CURL | Coach Kelly Cues', ch: 'Kelly Matthews' }
    },
    'Seated leg curl': {
      img: 'Seated_Leg_Curl', bw: false, lower: true, step: 2.5,
      setup: 'Sit with the pad on your lower legs.',
      steps: ['Hold the handles.', 'Curl down and pause.', 'Let the weight up slowly.'],
      feel: 'Back of the thighs.',
      video: { id: '8xXTKdc03Yk', title: 'HOW TO SEATED LEG CURL | Coach Kelly Cues', ch: 'Kelly Matthews' }
    },
    'Lat pulldown': {
      img: 'Wide-Grip_Lat_Pulldown', bw: false, lower: false, step: 2.5,
      setup: 'Thighs under the pads, hands on the bar.',
      steps: ['Chest up.', 'Pull the bar to your upper chest.', 'Let it rise slowly.'],
      feel: 'Back and arms.',
      video: { id: 'AtcrCtnah98', title: 'Lat Pulldown', ch: 'Girls Gone Strong | Women\'s Health & Fitness' }
    },
    'Assisted pull-up': {
      img: 'Band_Assisted_Pull-Up', bw: true, lower: false, step: 0,
      setup: 'Use the assist machine or a band.',
      steps: ['Start from a hang with shoulders set.', 'Pull until your chin clears the bar.', 'Lower slowly.'],
      feel: 'Back.',
      video: { id: 'wFj808u2HWU', title: 'How To Use The Assisted Pull Up Machine', ch: 'PureGym' }
    },
    'DB bench press': {
      img: 'Dumbbell_Bench_Press', bw: false, lower: false, step: 2,
      setup: 'Lie on a bench, dumbbells over your chest.',
      steps: ['Shoulder blades squeezed.', 'Lower to the sides of your chest.', 'Press up without bouncing.'],
      feel: 'Chest and arms.',
      video: { id: 'YwrzZaNqJWU', title: 'Flat Dumbbell Chest Press', ch: 'Women\'s Strength Nation by Holly Perkins' }
    },
    'Incline push-up': {
      img: 'Incline_Push-Up', bw: true, lower: false, step: 0,
      setup: 'Hands on a bench, body in one line.',
      steps: ['Lower your chest toward the bench.', 'Keep your hips from sagging.', 'Push away. Use a lower bench as you get stronger.'],
      feel: 'Chest and arms.',
      video: { id: 'PdW0wx8sFjY', title: 'Incline Push-Up', ch: 'Girls Gone Strong | Women\'s Health & Fitness' }
    },
    'Seated cable row': {
      img: 'Seated_Cable_Rows', bw: false, lower: false, step: 2.5,
      setup: 'Sit tall, feet on the platform.',
      steps: ['Pull the handle to your belly.', 'Squeeze your shoulder blades.', 'Reach forward slowly.'],
      feel: 'Middle of the back.',
      video: { id: 'uZ0r6iYcLwo', title: 'Seated Cable Row', ch: 'Women\'s Strength Nation by Holly Perkins' }
    },
    'Chest-supported DB row': {
      img: 'Dumbbell_Incline_Row', bw: false, lower: false, step: 2,
      setup: 'Chest on an incline bench, dumbbells hanging.',
      steps: ['Row the weights toward your hips.', 'Squeeze your shoulder blades.', 'Lower slowly.'],
      feel: 'Middle of the back.',
      video: { id: 'mHBOUz9KY9A', title: 'Chest Supported Row - How To Do A Chest Supported Row With Dumbbells', ch: 'Girls Gone Strong | Women\'s Health & Fitness' }
    },
    'Seated DB shoulder press': {
      img: 'Dumbbell_Shoulder_Press', bw: false, lower: false, step: 2,
      setup: 'Sit with your back on the pad.',
      steps: ['Start at ear level.', 'Press up and slightly in.', 'Lower with control.'],
      feel: 'Shoulders.',
      video: { id: 'xg-7dS8ZGKE', title: 'Seated Dumbbell Overhead Press', ch: 'Women\'s Strength Nation by Holly Perkins' }
    },
    'Arnold press': {
      img: 'Arnold_Dumbbell_Press', bw: false, lower: false, step: 2,
      setup: 'Sit tall, palms facing you.',
      steps: ['Press up as you turn your palms forward.', 'Stop before your shoulders shrug.', 'Lower and turn the palms back.'],
      feel: 'Shoulders.',
      video: { id: '7a57Gvlv_5Q', title: 'Arnold Press', ch: 'Women\'s Strength Nation by Holly Perkins' }
    },
    'Face pull': {
      img: 'Face_Pull', bw: false, lower: false, step: 1,
      setup: 'Rope at face height.',
      steps: ['Pull toward your eyes.', 'Elbows high, hands apart.', 'Return slowly.'],
      feel: 'Rear shoulders and upper back.',
      video: { id: 'CQ2drP5NX28', title: 'Face Pull', ch: 'Girls Gone Strong | Women\'s Health & Fitness' }
    },
    'Band pull-apart': {
      img: 'Band_Pull_Apart', bw: true, lower: false, step: 0,
      setup: 'Band held at chest height, arms straight.',
      steps: ['Pull the band apart to your chest.', 'Squeeze your shoulder blades.', 'Return slowly.'],
      feel: 'Upper back.',
      video: { id: 'KaquqW2LISc', title: 'Band Pull Apart - Modern Woman\'s Guide to Strength Training', ch: 'Girls Gone Strong | Women\'s Health & Fitness' }
    },
    'Dead bug': {
      img: 'Dead_Bug', bw: true, lower: false, step: 0, each: true,
      setup: 'Lie on your back, arms up, knees bent.',
      steps: ['Press your lower back into the floor.', 'Reach one arm overhead, then bring it back.', 'Swap arms. Keep your back down the whole time.'],
      feel: 'Stomach, with your back staying down.',
      video: { id: 'vuumFHsrGlo', title: 'Dead Bug Arms Only | Beginner Core Exercise Tutorial', ch: 'Lift With Michelle - Exercise Form Tutorials', note: 'Beginner version: arms only, as in the demo.' }
    },
    'Plank': {
      img: 'Plank', bw: true, lower: false, step: 0, hold: true, holdMin: 20, holdMax: 40,
      setup: 'Hands under shoulders. Elbows are fine too if that feels better.',
      steps: ['Squeeze your glutes.', 'Keep ribs down and body in one line.', 'Hold only while the shape stays good. The demo shows a high plank.'],
      feel: 'Stomach and glutes.',
      video: { id: 'u6ZelKyUM6g', title: 'How to Plank | The Right Way | Well+Good', ch: 'Well+Good' }
    },
    'Banded glute bridge': {
      img: 'Barbell_Glute_Bridge', bw: true, lower: true, step: 0,
      setup: 'Lie on your back, band above the knees.',
      steps: ['Feet flat, knees pushed out.', 'Drive through your heels.', 'Squeeze at the top, then lower.'],
      feel: 'Glutes.',
      video: { id: 'KiUmVd2Q4Ds', title: 'Mini Band Glute Bridge Tutorial | How To Do a Glute Bridge', ch: 'Lift With Michelle - Exercise Form Tutorials' }
    },
    'Frog pump': {
      img: 'Butt_Lift_Bridge', bw: true, lower: true, step: 0,
      setup: 'Lie on your back, soles of the feet together.',
      steps: ['Let your knees fall out.', 'Lift your hips and squeeze.', 'Lower with control.'],
      feel: 'Glutes.',
      video: { id: 'CPiumLSHjtc', title: 'Frog Pump', ch: 'Melanie Real Strong Mom' }
    },
    'Banded lateral walk': {
      img: null, bw: true, lower: true, step: 0, each: true,
      setup: 'Band around your knees or ankles.',
      steps: ['Soft knees, hips back a little.', 'Step sideways without swaying.', 'Keep toes pointing forward.'],
      feel: 'Side of the glutes.',
      video: { id: 'PhNkkOieB-8', title: 'Lateral Band Walk', ch: 'Women\'s Strength Nation by Holly Perkins' }
    },
    'Banded clamshell': {
      img: null, bw: true, lower: true, step: 0, each: true,
      setup: 'Lie on your side, knees bent, band above the knees.',
      steps: ['Keep your hips stacked.', 'Open the top knee.', 'Lower slowly. Swap sides.'],
      feel: 'Side of the glute.',
      video: { id: 'K9qytmsQVu0', title: 'Hip Exercise | Improve your clamshell with Dr. Kasia', ch: 'Focus Physical Therapy' }
    },
    'Hip-thrust hold': {
      img: 'Barbell_Hip_Thrust', bw: true, lower: true, step: 0, hold: true, holdMin: 10, holdMax: 20,
      setup: 'Shoulders on a bench, feet flat. Add a dumbbell on your hips only if the hold feels easy.',
      steps: ['Drive through your heels until your hips are level.', 'Hold and squeeze. Keep your ribs down.', 'Lower with control, then rest.'],
      feel: 'Glutes.',
      video: { id: 'I97xlJBPv3s', title: 'Hip-Thrust Hold', ch: 'Girls Gone Strong | Women\'s Health & Fitness', note: 'The demo is a bodyweight hold. A dumbbell is optional.' }
    },
    'Single-leg hip thrust': {
      img: 'Single_Leg_Glute_Bridge', bw: true, lower: true, step: 0, each: true,
      setup: 'Shoulders on a bench, one foot planted.',
      steps: ['Drive up with the planted heel.', 'Keep your hips level.', 'Squeeze, lower, then swap legs.'],
      feel: 'Glute of the working leg.',
      video: { id: 'rnz-HrKJNDc', title: 'Dumbbell Single-Leg Hip Thrust', ch: 'Girls Gone Strong | Women\'s Health & Fitness', note: 'The demo uses a dumbbell. Bodyweight is fine to start.' }
    },
    'DB step-up': {
      img: 'Dumbbell_Step_Ups', bw: false, lower: true, step: 2, each: true,
      setup: 'Knee-height box, dumbbells by your sides.',
      steps: ['Whole front foot on the box.', 'Drive through that heel to stand.', 'Lower slowly. Swap legs.'],
      feel: 'Front-leg glute.',
      video: { id: 'nE9Yh1JuCuo', title: 'Dumbbell Single Leg Step Up Form | How To Do a Step Up', ch: 'Lift With Michelle - Exercise Form Tutorials' }
    }
  };

  function slot(id, name, sets, min, max, rest, swap) {
    return { id, name, sets, min, max, rest, swap };
  }

  const SESSIONS = {
    A: {
      key: 'A', title: 'Glutes', minutes: 'about 50 min', lower: true,
      warmup: ['3 minutes of easy walking or cycling', '8 easy goblet squats or bodyweight squats', '10 banded glute bridges', '8 band walks each way'],
      exercises: [
        slot('A1', 'Barbell hip thrust', 3, 8, 10, 120, 'Smith machine hip thrust'),
        slot('A2', 'Smith machine squat', 3, 8, 10, 120, 'Leg press (feet high)'),
        slot('A3', 'Romanian deadlift', 3, 8, 10, 120, 'DB Romanian deadlift'),
        slot('A4', 'Bulgarian split squat', 2, 8, 10, 90, 'DB reverse lunge'),
        slot('A5', 'Seated hip abduction', 3, 12, 15, 60, 'Banded seated abduction'),
        slot('A6', 'Cable kickback', 2, 12, 15, 45, 'Glute kickback machine')
      ]
    },
    B: {
      key: 'B', title: 'Upper body', minutes: 'about 45 min', lower: false,
      warmup: ['Arm circles for 30 seconds', '10 band pull-aparts', '8 easy rows'],
      exercises: [
        slot('B1', 'Lat pulldown', 3, 8, 12, 90, 'Assisted pull-up'),
        slot('B2', 'DB bench press', 3, 8, 12, 90, 'Incline push-up'),
        slot('B3', 'Seated cable row', 3, 8, 12, 75, 'Chest-supported DB row'),
        slot('B4', 'Seated DB shoulder press', 2, 8, 12, 75, 'Arnold press'),
        slot('B5', 'Face pull', 2, 12, 15, 60, 'Band pull-apart'),
        slot('B6', 'Dead bug', 2, 8, 10, 45, 'Plank')
      ]
    },
    C: {
      key: 'C', title: 'Glutes again', minutes: 'about 50 min', lower: true,
      warmup: ['3 minutes of easy walking or cycling', '8 easy goblet squats', '10 banded glute bridges', '8 band walks each way'],
      exercises: [
        slot('C1', 'Barbell hip thrust', 3, 8, 10, 120, 'Smith machine hip thrust'),
        slot('C2', 'Goblet squat', 3, 8, 10, 90, 'Smith machine squat'),
        slot('C3', '45 degree glute extension', 3, 10, 12, 60, 'Cable pull-through'),
        slot('C4', 'DB reverse lunge', 2, 8, 10, 90, 'DB step-up'),
        slot('C5', 'Seated hip abduction', 3, 12, 15, 60, 'Banded seated abduction'),
        slot('C6', 'Lying leg curl', 2, 10, 12, 60, 'Seated leg curl')
      ]
    },
    D: {
      key: 'D', title: 'Short glutes', minutes: 'about 20 min', lower: true, optional: true,
      warmup: ['2 minutes of easy walking', '10 banded glute bridges'],
      exercises: [
        slot('D1', 'Banded glute bridge', 2, 12, 15, 45, 'Frog pump'),
        slot('D2', 'Banded lateral walk', 2, 10, 12, 45, 'Banded clamshell'),
        slot('D3', 'Hip-thrust hold', 2, 10, 20, 60, 'Single-leg hip thrust'),
        slot('D4', 'Cable kickback', 2, 12, 15, 45, 'Glute kickback machine')
      ]
    }
  };

  const api = { EX, SESSIONS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MargoProgram = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
