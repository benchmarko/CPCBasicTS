/* globals cpcBasic */

"use strict";

cpcBasic.addItem("", function () { /*
REM testov - Test overscan
REM
REM CPCBasic-keys: [32,"Space"]
REM TESTOV1.SCR (MONIKA): Test image from historical Bmp2DHR documentations
REM https://www.appleoldies.ca/cc65/docs/dhgr/MonochromeDitheringBmp2DHROverview.htm
REM TESTOV2.SCR (LENNA): Test image Lenna
REM http://www.lenna.org/
REM https://en.wikipedia.org/wiki/Lenna
REM
REM CPCBasicTS-only viewer (low RAM is not executing BASIC)
REM On real CPC use ANSHOW3's DI and save/restore routine.
MODE 2:INK 0,0:INK 1,26:BORDER 0
cpcbasic=PEEK(0)<>1
base=&4000:MEMORY base-1
RESTORE 590:GOSUB 550:'activate overscan
fs$[0]="TESTOV1.SCR":fs$[1]="TESTOV2.PBM"
FOR f=0 TO 1
f$=fs$[f]:GOSUB 13000
image=base
IF PEEK(image)=ASC("P") THEN FOR i=1 TO 2:WHILE PEEK(image)<>10:image=image+1:WEND:image=image+1:NEXT:INK 0,26:INK 1,0 ELSE INK 0,0:INK 1,26
GOSUB 360
NEXT f
'
RESTORE 600:GOSUB 550:MODE 2:INK 0,1:INK 1,24
PRINT "Normal display restored."
END
'
360 minr=0
FOR row=0 TO 21
target=49176+row*92
GOSUB 480
NEXT row
IF cpcbasic THEN minr=0 ELSE minr=2:'on a real CPC we can only start with 2 for the block &0000-&3FFF
FOR row=22 TO 33
target=(row-22)*92
GOSUB 480
NEXT row
'save"testov1x.scr",b,&4000,dest-&4000
CALL &BB18
RETURN
'
480 FOR raster=minr TO 7
dest=target+raster*2048
FOR column=0 TO 91
POKE dest+column,PEEK(image):image=image+1
NEXT column,raster
RETURN
'
550 FOR reg=1 TO 6
READ number,value:OUT &BC00,number:OUT &BD00,value
NEXT reg
RETURN
590 DATA 1,46,2,49,6,34,7,35,12,60,13,12
600 DATA 1,40,2,46,6,25,7,30,12,48,13,0
'
'load screen
13000 ON ERROR GOTO 13020
LOAD "!"+f$,base:GOTO 13050
13020 RESUME 13030
13030 OPENIN "!testov1.zip":CLOSEIN:'cpcBasic: extract screens from archive
ON ERROR GOTO 0:LOAD "!"+f$,base:' try again
13050 ON ERROR GOTO 0
RETURN
*/ });