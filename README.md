# CPCBasicTS Unchained - Run CPC BASIC in a Browser

CPCBasicTS lets you run CPC BASIC programs in a browser. The supported BASIC style is known as Amstrad CPC 6128 Locomotive BASIC 1.1.
BASIC programs are compiled to JavaScript so that it can be run in the browser. A library provides the functionality of the commands that are not directly available in JavaScript.

CPCBasicTS Links:
[CPCBasicTS Demo](https://benchmarko.github.io/CPCBasicTS/?example=cpcbasic),
[Colors CPC Demo](https://benchmarko.github.io/CPCBasicTS/?database=apps&example=test/colors),
[Source code](https://github.com/benchmarko/CPCBasicTS/),
[HTML Readme](https://github.com/benchmarko/CPCBasicTS/#readme),

CPCBasicTS is based on the JavaScript version [CPCBasic](https://github.com/benchmarko/CPCBasic/) 0.9.20, converted to TypeScript and further enhanced. New features are developed for CPCBasicTS.

## Features

- Run CPC BASIC programs in a browser
- Warp speed: Calculations are as fast as possible. Only frame fly and other events are in real-time
- CPC Basic Unchained: Breaking out of the CPC box, out of the CPC BASIC ROM. Less restrictions, extended by new features
- A BASIC compiler and not just an interpreter
- Import programs via drag&drop, tokenized BASIC and ASCII, also from DSK/ZIP files
- Lots of memory
- Runs locally without installation and without a server, even on mobile devices
- HTML5/TypeScript/JavaScript

[![A sample with cpcbasic](https://benchmarko.github.io/CPCBasicTS/img/cpcbasic.gif)](https://benchmarko.github.io/CPCBasicTS/?example=cpcbasic)

[![Art](https://benchmarko.github.io/CPCBasicTS/img/art.png)](https://benchmarko.github.io/CPCBasicTS/?database=apps&example=test/art)
[![Graphics](https://benchmarko.github.io/CPCBasicTS/img/graphics.png)](https://benchmarko.github.io/CPCBasicTS/?database=apps&example=test/graphics)
[![Labyrinth](https://benchmarko.github.io/CPCBasicTS/img/labyrinth.png)](https://benchmarko.github.io/CPCBasicTS/?database=apps&example=test/labyrinth)
[![Landscape](https://benchmarko.github.io/CPCBasicTS/img/landscape.png)](https://benchmarko.github.io/CPCBasicTS/?database=apps&example=test/landscape)

More examples are in the sample library [CPCBasicApps](https://benchmarko.github.io/CPCBasicApps/), [CPCBasicApps source](https://github.com/benchmarko/CPCBasicApps/#readme). They are included in CPCBasicTS as *apps*. Example: [10print](https://benchmarko.github.io/CPCBasicTS/?database=apps&example=demo/10print).

## Why CPCBasic

There are several great CPC emulators which emulate a complete CPC with exact timing and allow demos to run, pushing CPC hardware to its limits.

With CPC Basic we do not get that accuracy. But if we compile it to JavaScript, we usually achieve a much higher speed than the assembler programmed functionality that runs on a CPC or an emulator.

## Build locally

To build the browser app from source, install the dependencies and run the build script:

```bash
npm ci
npm run build
```

The build generates the distribution files in the `dist/` directory, including `dist/index.html`. Open `dist/index.html` in a browser to run the app locally, or serve the contents of `dist/` from a web server.
The browser app targets ES2020 and does not include legacy browser polyfills.

## Usage

- Open `dist/index.html` in a browser after building, or use the [hosted demo](https://benchmarko.github.io/CPCBasicTS/).
  The user interface shows several components. Additional components can be configured in the **View** settings dialog.
- The *CPCBasicTS* window is used to select an example.
  - Use the first selection field to choose a catalog: CPCBasic *examples*, CPCBasicApps *apps* or *rosetta*, LocoBasic *locobasic*, or browser *storage*. The CPCBasicApps, LocoBasic, and Rosetta catalogs are loaded remotely and require a network connection.
  - Use the *second selection field* to select a directory/path.
  - Use the *third selection field* to select a sample program. It will reset the CPC and run the program.
  - The **Settings** button opens a popover with settings.
    - The checkbox **Array Bounds** checks array bounds of the running program. Activating this option will slow down the program, so it is switched off per default.
    - The checkbox **Implicit Lines** allows to run BASIC programs without line numbers.
    - The checkbox **Trace Mode** switches on trace mode. Ths allows to show the source position in case of runtime errors.
    - The checkbox **Autorun** loads and runs an example when selected.
    - The checkbox **Sound** enables sound. If you start the app with the sound enabled, the sound needs to be activated by a user action, e.g. a click anywhere. This is a browser limitation.
    - The selection field **Canvas** allows to set the canvas type *Graphics*, *Text* or *None*. This will change the *CPC* window, (see below).
    - The selection field **Palette** allows to set the palette to Color, Green or Grey.
    - The range slider **Speed** allows to reduce the simulation speed (0..100). This is an experimental feature.
    - The selection field **layout** allows to select the keyboard layout AlphaNum, Alpha or Num.
    - The input field **Debug** allows to set the debug level.
       Debug messages can be seen in the Browser debugger or in the *Console Log* window.
    - Changed settings are reflected in the URL so the current configuration can be bookmarked or shared. (Please note that modifications of the BASIC program are not saved!)
    - The **Help** button opens the CPCBasicTS readme in the browser.
  - The **View** button opens a popover with view settings. The components can be enabled and disabled.
    - For Example: The checkbox **Console Log** allows to see the console log.
  - The **Gallery** button opens a gallery with examples from which you can select one.
- The *BASIC* window is used to input and modify the BASIC program.
  - Programs with multiple implementations provide an implementation picker in the BASIC toolbar. Switching implementations changes the source.
  - The **Check** button checks the syntax of the program. It compiles the program to JavaScript.
  - The **Renum** button opens a popover with functions to renumber lines.
    - The **Renum** popover button renumbers the lines (see also *RENUM*). **New** is the first resulting line, **Start** is the first existing line, **Step** is the increment, and **End** is the inclusive last existing line.
    - The **Add** button adds (missing) line numbers to the program. New numbers are increased by one.
    - The **Remove** button removes unreferenced line numbers from the program. Use the setting "Implicit Lines" to run such programs.
    - The **Undo** button reverts the last renum or pretty print.
    - The **Redo** button activates the last renum or pretty print.
  - The **Pretty** button opens a popover with functions to pretty print the program.
    - The **Pretty** popover button performs a pretty print on the input. There are options for pretty print:
      - The checkbox **Brackets** keeps the brackets (parenthesis) during pretty print. If unchecked, brackets are used only where needed. Please note that this could lead to overflows in expressions in some cases, where brackets were used to priorize a computation without overflow.
      - The checkbox **Colons** keeps the colons. If unset, colons are only used where needed. Multiple columns are removed.
      - The checkbox **Spaces** keeps whitespace and preserves the input as much as possible.
    - **Expand** puts each top-level statement on its own line, renumbers the program in steps of 10, and updates line references. An `IF ... THEN ... ELSE ...` statement stays together.
    - **Collapse** removes comments outside the leading comment block and combines adjacent lines when this does not remove a referenced line number, combine an `IF` statement, combine an unterminated string, or exceed the BASIC line-length limit. Review the result when using line references that are computed dynamically.
    - The **Undo** button reverts the last renum or pretty print.
    - The **Redo** button activates the last renum or pretty print.
  - The **Export** button opens an file export dialog. The BASIC source can be exported as ASCII, tokenized BASIC with AMSDOS header or in a DSK image file.
    Exported files can be imported in the file selecton menu or via Drag&Drop. They can also be used with CPC emulators like *CPCEMU*.
- The *CPC* window shows the output on a CPC screen.
  - The **Run** button compiles the BASIC program to JavaScript and runs it (simular to *RUN*).
    - If the focus is on the CPC screen, keystrokes will be detected by a running program or also in direct mode. An alternative way of input is the *virtual keyboard* below.
    - Programs can also provide on-screen keys for input; see [Program Keys](#program-keys).
  - The **Break** button stops the program. Normally, the first press of ESC suspends execution; pressing ESC again stops it or invokes the *ON BREAK* handler. *ON BREAK CONT* keeps its normal behavior of ignoring ESC. Use **Continue** to resume a suspended program.
  - The **Continue** button continues the program (similar to *CONT*).
  - The **More** button opens a popover with more functions.
    - The **Reset** button resets the CPC.
    - The **Screenshot** button creates a screenshot of the current CPC screen.
    - The **Fullscreen** button activates fullscreen mode of the CPC window.
    - The **Copy** button copies the text from the text view (if visible).
- The *Keyboard* window shows a virtual keyboard which can be also used with touch devices. It can be moved around. You can test the functionality with the test program [keyboard](https://benchmarko.github.io/CPCBasicTS/?database=apps&example=test/keyboard&showKbd=true).
- The *Input* window is an alternative way to send input to the CPC.
  - Input a (multiline) text (including Newline) and press the **Send** button.
  - Use the **Select File** button (or drag&drop) to import a file.
    File types are detected. ZIP files and DSK files can also be imported.
- The *Console* window shows the textual output. This is useful for copying and pasting the output. It is cleared when the CPC screen is cleared (*MODE* or *CLS*).
- The *Variables* window allows you to see the variables used by the program. Use the selection field to select a variable and see the details. Simple variables can also be modified. Variables are updated when the program stops.
- In the *JavaScript* window you will see the compiled JavaScript code. It can be changed and then executed with the **Run** button in this window. So it is possible to program the simulated CPC directly with JavaScript.

### Multiple implementations

An example can provide multiple named implementations while retaining one catalog entry:

```js
cpcBasic.addItem("", {
    defaultImplementation: "extended",
    implementations: [
        { id: "extended", title: "Extended", source: function () { /*
10 PRINT "Extended"
*/ } },
        { id: "compact", title: "10-line", source: function () { /*
10 PRINT "Compact"
*/ } }
    ]
});
```

The `id` is used for direct selection. Use the `implementation` URL parameter together with `example`, for example:

```text
?example=test/testpimp&implementation=compact
```

The requested implementation applies only to the example named by `example`. If that ID is unavailable, the example's declared default (or its first implementation) is used. Changing examples clears the request; each example retains its own selected implementation.

The normal `autorun` setting also applies when loading an implementation directly.

## Extensions and Features

- File operations work on Browser local storage memory (check in Browser: e.g. Developement tools, Application).
  - Use "storage" in the "CPC BASIC" selection field to load files.
  - Specific for *RUN*, *LOAD*, *MERGE*, *OPENIN*: If a file is not found in storage memory and an example with the name exists in the current directory, this example is loaded.
  - Use Drag & Drop on the CPC canvas or on the input drop zone to import files. An AMSDOS header is detected.
  File types can be normal ASCII, tokenized BASIC, protected (tokenized) BASIC, or Binary. ZIP files and DSK files can also be imported.
- Mouse clicks on CPC canvas: If the canvas is not active, click on it to activate it.
  The border color changes. A click on a character written in text mode puts this character in the keyboard input queue.
  The next *INKEY$* will return it. This could be useful to select options presented on the screen.
  Another feature: After a MOVE 1000,1000, a mouse click does a *MOVE* at the click position.
  This can be detected by a BASIC program.
  Example: [Mouse Painting](https://benchmarko.github.io/CPCBasicTS/?database=apps&example=test/mousepa)
- *MODE 3*: High resolution mode with real 640x400 pixels, 16 colors and 8x8 pixels per character.
  This is different to the unofficial and not very useful Gate Array mode 3 on a real CPC: [CPC live: Graphics](http://cpctech.cpc-live.com/docs/graphics.html).
Several examples use CPCBasicTS mode 3 when available, e.g. [Art](https://benchmarko.github.io/CPCBasicTS/?database=apps&example=test/art), [Landscape](https://benchmarko.github.io/CPCBasicTS/?database=apps&example=test/landscape), [Rectangles](https://benchmarko.github.io/CPCBasicTS/?database=apps&example=test/rectangles).
- *|MODE,n*: Change mode without *CLS*, including mode 3.
- *|RENUM,new,old,step,end*: renumbers existing lines from `old` through `end` (inclusive), starting at `new` in increments of `step`
- Integer computations are not limited to 16 bit but use 32 bit.
- *PEEK & POKE* features:
  - Access screen memory in screen base address range, e.g. &C000-&FFFF or &4000-&7FFF
  - Access character map data starting at *HIMEM*+1 after *SYMBOL AFTER* n with n<256
- Runs also on the command line with nodeJS:
  - Remote URL: `node ./dist/cpcbasic.js sound=false showCpc=false debug=0 databaseDirs=https://benchmarko.github.io/CPCBasicApps/apps database=apps example=math/euler`
  - Or with local examples: `node ./dist/cpcbasic.js sound=false showCpc=false debug=0 databaseDirs=./examples example=test/testpage` (The test page does not fully work.)

For deterministic, non-interactive BASIC execution in Node.js, use the `cpcbasicts/node` API. Importing it does not start the command-line application:

```js
const { compile } = require("cpcbasicts/node");

const machine = compile("10 PRINT \"HELLO\"\n20 END").createHeadlessMachine();
const result = machine.run();

console.log(result.reason, machine.getOutput());
```

Each machine has its own runtime state. Compilation failures throw `HeadlessCompileError`; unsupported hardware and timing features are reported by the headless runtime rather than requiring browser APIs.

See [HEADLESS.md](./docs/HEADLESS.md) for the controller API, execution limits, supported devices, and focused tests.

The browser entrypoints are `cpcbasicUI.js` followed by `cpcbasic.js`. The UI bundle exposes the `cpcbasicUI.UI` implementation; the engine entrypoint consumes that interface, so a different UI can be supplied instead.

### Program Keys

Programs can declare on-screen keys for CPCBasicTS in a standalone BASIC comment. The value is a flat array of `key, text` pairs, where `key` is a single-character string, an integer CPC character code from 0 to 255, or 256 plus a CPC key number from 0 to 79. `text` is the button text or a code which is converted to a button text letter. The button text can contain Unicode escapes, e.g. `\u21BB`. In JavaScript it must be written as `\\u21BB`.

```basic
REM CPCBasic-keys: ["a","a","d",""," ","Space",13,"Enter"]
```

While pressed, program keys for `a-z`, `A-Z`, `0-9`, punctuation, space, and Enter also set the corresponding CPC keyboard state for `INKEY(n)`. For example, `INKEY(64)` checks the `1` key, and `INKEY(69)` checks `a`/`A` (`A` also sets the shift bit). CPC codes for Copy (224), cursor keys (240-243), Escape (27), Delete/Clear (16), Backspace (127), and joystick directions (8-11) are also mapped. Other program keys continue to provide character input without an `INKEY` state.

Use `256+n` to explicitly map a program key to CPC keyboard key `n`, and enqueue that CPC key's usual character. For example, `324` (`256+68`) is Tab, `331` is joystick right, and `332` is joystick fire 1. Modifier keys without an input character enqueue nothing.

## Restrictions

- Simulation is not always complete:
  - It is BASIC only and can not execute Z80 machine code
  - Sound: *ENV*: Not all hardware volume envelopes are implemented
  - Unimplemented commands are ignored: *AUTO*, *PRINT #8*, *SPEED WRITE*, *WIDTH*, *WRITE #8*, some AMDSOS commands.
- Simulation is not always accurate:
  - Programs run much faster than the original CPC. But The goal is that most BASIC programs run without change. Otherwise, it is possible to insert delays.
  - Error messages are sometimes different but and usually more precise
  - Floating point results may be different because they are calculated with higher precision.
  - Multi-line strings containing LF (\n): There is the heuristic that they are only detected if the following line starts with a number.
  - Interpreted CPC BASIC may contain lines of arbitrary content if they are not executed, e.g. comments without marking them as comments. The CPCBasicTS compiler does not allow this.
  - *FOR* loop: A untyped loop variable is changed even if you switch to anoter type in the loop with *DEFINT*, *DEFREAL* or *DEFSTR*.
    `FOR i=1 TO 3: ?i: DEFINT i: i=4: NEXT` returns 1.
  - *RESUME* without a line number and *RESUME NEXT* activate trace mode without trace output. They do not fully work when the command with the error is not the only command in the line.
- The resulting JavaScript may look strange because there is no *GOTO* in JavaScript.
  Furthermore, control structures like *FOR*, *WHILE* and *IF* need to be converted into a *GOTO* like structure because for some commands and events it is necessary to jump out of a block.
  - Maybe something more...

## Programming hints

- CPCBasicTS is BASIC with Warp speed. However, do not use busy waiting. Put in commands like *FRAME* or *CALL &BD19*.
  - An example of inserting a one second delay: `t!=TIME+300:WHILE TIME<t!:CALL &BD19:WEND` .
  - There is a special feature when using the *INKEY$* function: if it does not return keys more than once during a frame, an implicit *FRAME* (or *CALL &BD19*) is called.
    - An example to wait for 5 seconds or a keypress (you may check that the CPU load stays low):
    `t!=TIME+300*5:WHILE TIME<t! AND INKEY$="":WEND`
    - This is not true for the *INKEY* function. Use *CALL &BD19* to avoid busy waiting. An example to wait 5 seconds or the SPACE key: `t!=TIME+300*5:WHILE TIME<t! AND INKEY(47)<0:CALL &BD19:WEND`
- If there is *TRON* in the source code, the resulting JavaScript is compiled with trace information. This will provide source code positioning also for runtime errors, even if you deactivate trace output in basic with *TROFF*. Trace information can also be enabled with the URL parameter "trace=true".
- Use *OPENIN* and *INPUT#9* to load data from a file in the current "directory" or from Browser local storage
- If the program is complete (that means, no *MERGE* or *CHAIN MERGE* inside), line number destinations are checked for existence. For example, if the line number in *GOTO line* does not exist, the compilation fails.
- The commands and functions are checked for correct number of arguments and mostly also for correct argument types.
- There are some static type checks which prevent a program from being compiled, e.g. when using a string when a number is espected: `chr$("A")`. Or when using a number when a string is expected: `ASC(0)`. If you want to run such a program, make sure you put an *ON ERROR GOTO line* with line>0 just before the erroneous statement.

## BASIC Features

Did you know?

- Comparison operators can be used in assignment, e.g. equal and not equal: `a=0: t=(a=0): f=(a<>0): ?t;f` returns -1 and 0 for true and false.
- Instead of the comparison operators <= or >= you could also write =< or =>.  When tokenized, it is converted to the "standard" format (currently not for CPCBasic).
- *ENV*: Special syntax with "=" to define hardware volume envelopes, e.g. `ENV num,=reg,period`. Same for *ENT*, e.g. `ENT num,=period,ti`
- Arrays can be indexed by parentheses or by brackets, but also with mixed style, e.g. `a(3]=6: ?a[3)` returns 6.
- When you use float parameters where integer parameters are expected they are automatically rounded, e.g. `MODE 1.5` sets MODE 2. This works also for array indices, e.g.
`a(3.2)=3:a(3.5)=4:?a(2.5);a(4.4)` returns 3 and 4.
- Variables typed with DEFINT, DEFREAL or DEFSTR are aliases for those with a type extension, e.g. `DEFINT a: a=1: a%=2: ?a;a%` returns 2 and 2.
- *MIN* and *MAX* do not only accept numbers as arguments but also a single string argument which they will return, e.g. `MIN("ab");MAX("cd")` return "ab" and "cd".
- Tokenized BASIC contains a lot of spaces which can be squeezed out and visualized by colons at the end of the line. Put this code fragment at the end of the program and run it: `a=&170:WHILE PEEK(a)<>0:e=a+PEEK(a):FOR i=a TO e-2:POKE a,PEEK(i):a=a+ABS(PEEK(i)<>&20):NEXT:FOR i=a TO e-2:POKE i,&01:NEXT:a=e:?:WEND` . This simple version expects lines not longer than 255 characters or tokens and will also modify strings and comments (currently not for CPCBasic).
- *ELSE* as command without preceding *IF* is similar to a comment

## Supported CALLs and OUTs

### CALLs

A list of *CALL*s which are supported. Other *CALL*s are ignored.

- *CALL &BB00*: KM Initialize (KM Reset and reset also CPC key extensions)
- *CALL &BB03*: KM Reset (clear input and reset expansion tokens)
- *CALL &BB06*: KM Wait Char (CPCBasic: same as *Call &BB18*)
- *CALL &BB0C*: KM Char Return (depending on number of arguments)
- *CALL &BB18*: KM Wait Key
- *CALL &BB4E*: TXT Initialize (initialize window parameter, delete custom chars)
- *CALL &BB51*: TXT Reset (reset control character buffer)
- *CALL &BB5A*: TXT Output (*PRINT* text char including control codes, depending on number of arguments)
- *CALL &BB5D*: TXT WR Char (*PRINT* text char depending on number of arguments)
- *CALL &BB6C*: TXT Clear Window
- *CALL &BB7B*: TXT Cursor Enable
- *CALL &BB7E*: TXT Cursor Disable
- *CALL &BB81*: TXT Cursor On
- *CALL &BB84*: TXT Cursor Off
- *CALL &BB8A*: TXT Place Cursor
- *CALL &BB8D*: TXT Remove Cursor
- *CALL &BB90*: TXT Set Pen (set *PEN* depending on number of arguments)
- *CALL &BB96*: TXT Set Paper (set *PAPER* depending on number of arguments)
- *CALL &BB9C*: TXT Inverse (same as *PRINT CHR$(24)*)
- *CALL &BB9F*: TXT Set Back (set *PEN* transparent mode, depending on number of arguments)
- *CALL &BBDB*: GRA Clear Window
- *CALL &BBDE*: GRA Set Pen (set *GRAPHICS PEN* depending on number of arguments)
- *CALL &BBE4*: GRA Set Paper (set *GRAPHICS PAPER* depending on number of arguments)
- *CALL &BBFC*: GRA WR Char (*PRINT* graphics char depending on number of arguments)
- *CALL &BBFF*: SCR Initialize (set *MODE* 1, reset inks, clear screen)
- *CALL &BC02*: SCR Reset
- *CALL &BC06,nn*: SCR SET BASE (really &BC08; set screen start high byte: &00, &40, &80 or &C0; not for CPC 664)
- *CALL &BC07,nn*: SCR SET BASE (really &BC08; compatible with all CPC 464/664/6128)
- *CALL &BC0E*: SCR Set Mode (set *MODE* depending on number of arguments)
- *CALL &BC59*: SCR Access (set graphics mode depending on number of arguments)
- *CALL &BCA7*: SOUND Reset
- *CALL &BCB6*: SOUND Hold (TODO)
- *CALL &BCB9*: SOUND Continue (TODO)
- *CALL &BD19*: MC Wait Flyback (wait for screen beam flyback; same as *FRAME*)
- *CALL &BD1C*: MC Set Mode (set view *MODE* depending on number of arguments)
- *CALL &BD3D*: KM Flush (*CLEAR INPUT*; CPC 664/6128 only)
- *CALL &BD49*: GRA Set First (set *MASK* first pixel, depending on number of arguments; CPC 664/6128 only)
- *CALL &BD4C*: GRA Set Mask (set *MASK*, depending on number of arguments; CPC 664/6128 only)
- *CALL &BD52*: GRA Fill (*FILL*, depending on number of arguments; CPC 664/6128 only)
- *CALL &BD5B*: KL RAM SELECT (depending on number of arguments; CPC 6128 only)

### OUTs

- *OUT &7Fxx,nn*: Select RAM bank in range &4000-&7FFF; &C0=default; &C4-&FF=additional banks
- *WAIT &F5xx,1*: Wait for Frame Fly (similar to *CALL &BD19* or *FRAME*)

## Debugging

- Use the URL parameter *trace=true* to compile with trace functionality. This will provide source code positioning also for runtime errors.
- For debugging in a desktop browser, you typically use the Browser Development Tools (F12).
- You can also use a *Console log* window, which is usually hidden. Enable it with the URL parameters *showConsoleLog=true&debug=2*. Example:
 [CPCBasicTS Debug](https://benchmarko.github.io/CPCBasicTS/?showConsoleLog=true&debug=2).
 This is especially useful on mobile devices. If necessary, delete the content manually.

## URL parameters

Common URL parameters are listed below. Changed settings are reflected in the URL so a configuration can be bookmarked or shared.

- arrayBounds=false (check array bounds)
- autorun=true
- canvasType=graphics ("graphics", "text", "none")
- databaseDirs=examples (example base directories, comma separated, name can be assigned with "=")
  - Example: `databaseDirs=./examples,https://benchmarko.github.io/CPCBasicApps/apps,https://benchmarko.github.io/LocoBasic/examples=locobasic,storage`
- database=examples (selected database)
- debug=0 (debug level)
- example=cpcbasic (selected sample program)
- exampleIndex=0index.js (example index file used for each entry in databaseDirs)
- implementation= (selected implementation ID, if the example provides multiple implementations)
- implicitLines=false (allow implicit line numbers)
- input= (keyboard input when starting the app, use %0D as return charcter)
- integerOverflow=false (check for integer overflow in integer DIV, MOD, AND, OR, XOR, NOT)
- kbdLayout=alphanum (virtual keyboard layout: alphanum, alpha, num)
- linesOnLoad=true (add missing line numbers on load, if script starts with "REM " and not in implicitLines mode)
- palette=color ("color", "green", "grey")
- random=cpc ("cpc" or "minstd" to select random number generator)
- selectDataFiles=false (select data files in example selection)
- showConsoleLog=false
- showCpc=true (show the CPC window)
- showGallery=false
- showInput=true
- showInp2=false
- showKbd=false
- showMore=false
- showOutput=false
- showPretty=false
- showRenum=false
- showResult=false
- showVariable=false
- showSettings=false
- sound=true (sound enabled or disabled)
- speed=100
- trace=false (trace mode)

(Some URL parameters are experimental and may change.)

## Development, Testing

Run the regular build and test checks locally:

```bash
npm ci
npm run build
npm run lint
npm run test
npm run testnode
```

The [test overview](https://benchmarko.github.io/CPCBasicTS/test/index.html) links to the [unified QUnit suite](https://benchmarko.github.io/CPCBasicTS/test/testsuite.qunit.html) and the [IFrame test](https://benchmarko.github.io/CPCBasicTS/test/testIFrames.html). The bundled suite accepts `generateAll=true` to print generated expected results; `generateKeys=true` is also available. `npm run testAll` additionally processes the configured example catalogs and can take longer.

## Possible Future Enhancements

- Save and restore snapshot of variables, including system state variables
- Can we detect busy loops and insert *FRAME* automatically? Or invent some "real time" mode? Or use a speed control to change the speed?
- Further optimizations of the resulting JavaScript code
- Further checks during compile time
- Support some simple Z80 assembler programs
- Shall we support hardware scrolling with *OUT* or is it already a hardware emulation feature?
- Extension: More colors, e.g. 256
- Smooth character map from 8x8 to 8x16

## Links

- [Amstrad CPC 6128 User Instructions](http://www.cpcwiki.eu/manuals/AmstradCPC6128-hypertext-en-Sinewalker.pdf), or:
  [Schneider CPC 6128 Benutzerhandbuch](https://acpc.me/ACME/MANUELS/[DEU]DEUTSCH(GERMAN)/CPC6128_SCHNEIDER[DEU]_Erste_Ausgabe_1985[OCR].pdf)

- [ROM-Listing CPC 464/664/6128](http://www.cpcwiki.eu/index.php/ROM-Listing_CPC_464/664/6128) - German, excellent information

- [Das Scheider CPC Systembuch](https://k1.spdns.de/Vintage/Schneider%20CPC/Das%20Scheider%20CPC%20Systembuch.pdf) - German, excellent information

- [Locomotive BASIC](https://de.wikipedia.org/wiki/Locomotive_BASIC) - Wikipedia

- [Locomotive BASIC](https://www.cpcwiki.eu/index.php/Locomotive_BASIC) - Description of the CPC Basic Dialect

- [Disassembly of Locomotive BASIC v1.1](http://cpctech.cpc-live.com/docs/basic.asm) - If you do not have the ROM listing at hand

- [Amstrad CPC BASIC Source](https://github.com/Bread80/Amstrad-CPC-BASIC-Source)

- [CPC6128 Firmware Source](https://github.com/Bread80/CPC6128-Firmware-Source)

- [The story of Amstrad’s amazing CPC 464](https://www.theregister.co.uk/2014/02/12/archaeologic_amstrad_cpc_464/)

- [CPCemu](http://www.cpc-emu.org/) - CPC Emulator, since version 2.0 with very accurate emulation

- [Arnold TNG - The Warp factor](http://www.yasara.org/cpc/index.html) - Modified Arnold CPC emulator at various speed levels.

- [Simple Web Basic](https://yohan.es/swbasic/) - A link collection of basic interpreters for the Web (2010)

- [qb.js: An implementation of QBASIC in Javascript](http://stevehanov.ca/blog/?id=92)

- [JSBasic - A BASIC to JavaScript Compiler](https://www.codeproject.com/Articles/25069/JSBasic-A-BASIC-to-JavaScript-Compiler), with
  [Demo: SpaceWar](http://jsbasic.apphb.com/default.aspx?sourceCode=SpaceWar)

- [Top Down Operator Precedence](http://crockford.com/javascript/tdop/tdop.html) - Douglas Crockford, 2007-02-21. CPCBasicTS uses this approach.

- [BM Benchmark Suite](https://github.com/benchmarko/BMbench) - A collection of simple benchmarks in various programming languages

- [Locomotive Software](https://www.cpcwiki.eu/index.php/Locomotive_Software) - The developer of CPCs BASIC and operating system

- [CodeMirror](https://codemirror.net/) code editor used for the CPCBasicTS UI -
[Source code](https://code.haverbeke.berlin/codemirror/dev/)

### **mv, 08/2022**
