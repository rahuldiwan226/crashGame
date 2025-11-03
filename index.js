  const app = new PIXI.Application({
      width: 800,
      height: 600,
      backgroundColor: 0x0a0e27,
      antialias: true
    });
    document.body.appendChild(app.view);

    // Game state variables
    let gameActive = false;
    let multiplier = 1.00;
    let crashPoint = 0;
    let startTime = 0;
    let cashedOut = false;
    let cashOutMultiplier = 0;
    const graphPoints = [];

    // Create background panel
    const bgPanel = new PIXI.Graphics();
    bgPanel.beginFill(0x1a1f3a);
    bgPanel.drawRoundedRect(50, 50, 700, 500, 15);
    bgPanel.endFill();
    app.stage.addChild(bgPanel);

    // Title
    const titleText = new PIXI.Text('CRASH GAME', {
      fontFamily: 'Arial',
      fontSize: 32,
      fontWeight: 'bold',
      fill: 0xffffff
    });
    titleText.anchor.set(0.5);
    titleText.x = 400;
    titleText.y = 80;
    app.stage.addChild(titleText);

    // Graph container
    const graphContainer = new PIXI.Container();
    graphContainer.x = 75;
    graphContainer.y = 120;
    app.stage.addChild(graphContainer);

    // Graph background
    const graphBg = new PIXI.Graphics();
    graphBg.beginFill(0x0f1419);
    graphBg.drawRect(0, 0, 650, 280);
    graphBg.endFill();
    graphContainer.addChild(graphBg);

    // Graph line
    const graphLine = new PIXI.Graphics();
    graphContainer.addChild(graphLine);

    // Multiplier display (center of graph)
    const multiplierText = new PIXI.Text('1.00x', {
      fontFamily: 'Arial',
      fontSize: 96,
      fontWeight: 'bold',
      fill: 0x00ff88
    });
    multiplierText.anchor.set(0.5);
    multiplierText.x = 400;
    multiplierText.y = 260;
    app.stage.addChild(multiplierText);

    // Status message
    const statusText = new PIXI.Text('Click START to begin', {
      fontFamily: 'Arial',
      fontSize: 24,
      fill: 0xaaaaaa
    });
    statusText.anchor.set(0.5);
    statusText.x = 400;
    statusText.y = 340;
    app.stage.addChild(statusText);

    // Result text
    const resultText = new PIXI.Text('', {
      fontFamily: 'Arial',
      fontSize: 28,
      fontWeight: 'bold',
      fill: 0xffffff
    });
    resultText.anchor.set(0.5);
    resultText.x = 400;
    resultText.y = 380;
    app.stage.addChild(resultText);

    // Button creation helper
    function createButton(text, x, y, width, height, color) {
      const btn = new PIXI.Container();
      btn.x = x;
      btn.y = y;
      btn.interactive = true;
      btn.cursor = 'pointer';
      
      const bg = new PIXI.Graphics();
      bg.beginFill(color);
      bg.drawRoundedRect(0, 0, width, height, 10);
      bg.endFill();
      btn.addChild(bg);
      
      const label = new PIXI.Text(text, {
        fontFamily: 'Arial',
        fontSize: 20,
        fontWeight: 'bold',
        fill: 0xffffff
      });
      label.anchor.set(0.5);
      label.x = width / 2;
      label.y = height / 2;
      btn.addChild(label);
      
      btn.bg = bg;
      btn.label = label;
      btn.isEnabled = true;
      
      btn.on('pointerover', () => {
        if (btn.isEnabled) bg.tint = 0xcccccc;
      });
      
      btn.on('pointerout', () => {
        bg.tint = 0xffffff;
      });
      
      btn.setEnabled = (enabled) => {
        btn.isEnabled = enabled;
        btn.interactive = enabled;
        btn.alpha = enabled ? 1 : 0.5;
      };
      
      return btn;
    }

    // Create buttons
    const startBtn = createButton('START GAME', 250, 450, 150, 50, 0x4a90e2);
    app.stage.addChild(startBtn);

    const cashOutBtn = createButton('CASH OUT', 420, 450, 150, 50, 0xf5a623);
    cashOutBtn.setEnabled(false);
    app.stage.addChild(cashOutBtn);

    // Generate random crash point
    function generateCrashPoint() {
      // Uses a house edge formula similar to real crash games
      // This gives a better distribution with higher multipliers more often
      const e = Math.random();
      const crashPoint = 0.99 / (1 - e);
      return Math.max(1.01, Math.min(crashPoint, 100));
    }

    // Start the game
    function startGame() {
      gameActive = true;
      cashedOut = false;
      cashOutMultiplier = 0;
      multiplier = 1.00;
      crashPoint = generateCrashPoint();
      startTime = Date.now();
      graphPoints.length = 0;
      
      statusText.text = 'Game in progress...';
      statusText.style.fill = 0xaaaaaa;
      resultText.text = '';
      multiplierText.style.fill = 0x00ff88;
      
      startBtn.setEnabled(false);
      cashOutBtn.setEnabled(true);
      
      console.log('Crash point set to:', crashPoint.toFixed(2) + 'x');
    }

    // Cash out
    function cashOut() {
      if (gameActive && !cashedOut) {
        cashedOut = true;
        cashOutMultiplier = multiplier;
        cashOutBtn.setEnabled(false);
        
        statusText.text = 'Cashed out!';
        statusText.style.fill = 0x00ff88;
        resultText.text = `You won at ${cashOutMultiplier.toFixed(2)}x`;
        resultText.style.fill = 0x00ff88;
      }
    }

    // Crash the game
    function crash() {
      gameActive = false;
      multiplierText.text = crashPoint.toFixed(2) + 'x';
      multiplierText.style.fill = 0xff4444;
      
      if (cashedOut) {
        statusText.text = 'Safe! Cashed out before crash';
        statusText.style.fill = 0x00ff88;
      } else {
        statusText.text = 'CRASHED!';
        statusText.style.fill = 0xff4444;
        resultText.text = 'You lost!';
        resultText.style.fill = 0xff4444;
      }
      
      cashOutBtn.setEnabled(false);
      
      // Re-enable start button after delay
      setTimeout(() => {
        startBtn.setEnabled(true);
        multiplierText.style.fill = 0x00ff88;
        statusText.text = 'Click START to play again';
        statusText.style.fill = 0xaaaaaa;
        multiplierText.text = '1.00x';
        resultText.text = '';
      }, 3000);
    }

    // Button click handlers
    startBtn.on('pointerdown', () => {
      if (startBtn.isEnabled) {
        startGame();
      }
    });

    cashOutBtn.on('pointerdown', () => {
      if (cashOutBtn.isEnabled) {
        cashOut();
      }
    });

    // Game loop
    app.ticker.add(() => {
      if (gameActive) {
        const elapsed = (Date.now() - startTime) / 1000;
        
        // Calculate multiplier with exponential growth
        multiplier = Math.pow(1.1, elapsed * 2);
        
        // Check if crash point reached
        if (multiplier >= crashPoint) {
          multiplier = crashPoint;
          crash();
          return;
        }
        
        // Update multiplier display
        multiplierText.text = multiplier.toFixed(2) + 'x';
        
        // Update graph
        const x = Math.min((elapsed / 5) * 650, 650);
        const y = 280 - Math.min((multiplier - 1) * 50, 260);
        
        graphPoints.push({ x, y });
        if (graphPoints.length > 200) {
          graphPoints.shift();
        }
        
        // Draw graph line
        graphLine.clear();
        if (graphPoints.length > 1) {
          graphLine.lineStyle(4, 0x00ff88, 1);
          graphLine.moveTo(graphPoints[0].x, graphPoints[0].y);
          
          for (let i = 1; i < graphPoints.length; i++) {
            graphLine.lineTo(graphPoints[i].x, graphPoints[i].y);
          }
        }
      }
    });