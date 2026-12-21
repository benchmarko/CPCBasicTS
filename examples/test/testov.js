/* globals cpcBasic */

"use strict";

cpcBasic.addItem("", function () { /*
100 REM testov - Test overscan
110 REM
115 REM XXXCPCBasic-keys: [32,"Space"]
116 REM TESTOV1.SCR (MONIKA): Test image from historical Bmp2DHR documentations
117 REM https://www.appleoldies.ca/cc65/docs/dhgr/MonochromeDitheringBmp2DHROverview.htm
118 REM
120 REM CPCBasicTS-only viewer (low RAM is not executing BASIC)
130 REM On real CPC use ANSHOW3's DI and save/restore routine.
140 MODE 2:INK 0,0:INK 1,26:BORDER 0
150 base=&4000:MEMORY base-1
160 f$="TESTOV1.SCR":GOSUB 13000
170 RESTORE 450:GOSUB 410: 'activate overscan
180 image=base
190 FOR row=0 TO 21
200 target=49176+row*92
210 GOSUB 340
220 NEXT row
230 FOR row=22 TO 33
240 target=(row-22)*92
250 GOSUB 340
260 NEXT row
270 'save"testov1x.scr",b,&4000,dest-&4000
280 CALL &BB18
290 RESTORE 460:GOSUB 410:MODE 2
300 PRINT "Normal display restored."
310 END 
320 '
330 '
340 FOR raster=0 TO 7
350 dest=target+raster*2048
360 FOR column=0 TO 91
370 POKE dest+column,PEEK(image):image=image+1
380 NEXT column,raster
390 RETURN
400 '
410 FOR reg=1 TO 6
420 READ number,value:OUT &BC00,number:OUT &BD00,value
430 NEXT reg
440 RETURN
450 DATA 1,46,2,49,6,34,7,35,12,60,13,12
460 DATA 1,40,2,46,6,25,7,30,12,48,13,0
12980 '
12990 'load screen
13000 ON ERROR GOTO 13020
13010 LOAD "!" + f$:GOTO 13050
13020 RESUME 13030
13030 OPENIN "!testov1.zip":CLOSEIN:'cpcBasic: extract screens from archive
13040 ON ERROR GOTO 0:LOAD "!" + f$ :' try again
13050 ON ERROR GOTO 0
13060 RETURN
*/ });