/* globals cpcBasic */

"use strict";

cpcBasic.addItem("", {
	defaultImplementation: "basic",
	implementations: [
		{
			id: "basic", title: "BASIC", source: `
100 REM testscn - Test Sucomp compression (BASIC)
110 REM
115 REM CPCBasic-keys: [32,"Space"]
120 REM
130 REM CPCBasicTS-only viewer
140 MODE 2:INK 0,0:INK 1,26:BORDER 0
150 base=&4000:target=base:MEMORY base-1
160 f$="TESTSCN1.SCN":LOAD "!" + f$
165 GOSUB 1010: 'decompress Sucomp data
170 RESTORE 450:GOSUB 410: 'activate overscan
180 image=target
190 FOR y=0 TO 271
200 row=INT(y/8):raster=y MOD 8
210 IF row<22 THEN dest=49176+row*92+raster*2048 ELSE dest=(row-22)*92+raster*2048
220 GOSUB 340
230 NEXT y
280 CALL &BB18
290 RESTORE 460:GOSUB 410:MODE 2
300 PRINT "Normal display restored."
310 END
320 '
330 '
340 FOR column=0 TO 91
350 POKE dest+column,PEEK(image):image=image+1
360 NEXT column
390 RETURN
400 '
410 FOR reg=1 TO 6
420 READ number,value:OUT &BC00,number:OUT &BD00,value
430 NEXT reg
440 RETURN
450 DATA 1,46,2,49,6,34,7,35,12,60,13,12
460 DATA 1,40,2,46,6,25,7,30,12,48,13,0
1000 REM Decode Sucomp data
1010 packed=23098:finishout=target+25024:source=finishout-packed
1011 FOR index=packed-1 TO 0 STEP-1
1012 POKE source+index,PEEK(base+index)
1013 NEXT index
1014 output=target:inputend=source+packed
1020 WHILE source<inputend
1030 IF PEEK(source)=77 AND PEEK(source+1)=74 AND PEEK(source+2)=72 THEN GOSUB 1070 ELSE GOSUB 1290
1040 WEND
1050 IF output<>finishout THEN PRINT "Invalid Sucomp output":ERROR 5
1060 RETURN
1070 IF source+5>inputend THEN PRINT "Truncated Sucomp header":ERROR 5
1080 size=PEEK(source+3)+256*PEEK(source+4)
1090 IF size=0 OR output+size>finishout THEN PRINT "Invalid Sucomp chunk":ERROR 5
1100 source=source+5
1110 chunkend=output+size
1120 WHILE output<chunkend
1130 IF source>=inputend THEN PRINT "Truncated Sucomp chunk":ERROR 5
1140 value=PEEK(source):source=source+1
1150 IF value=1 THEN GOSUB 1200 ELSE POKE output,value:output=output+1
1160 WEND
1170 RETURN
1180 '
1190 '
1200 IF source+1>=inputend THEN PRINT "Truncated Sucomp fill":ERROR 5
1210 repeats=PEEK(source):fillbyte=PEEK(source+1):source=source+2
1220 IF repeats<=0 OR output+repeats>chunkend THEN PRINT "Invalid Sucomp fill":ERROR 5
1230 FOR index=1 TO repeats
1240 POKE output,fillbyte:output=output+1
1250 NEXT index
1260 RETURN
1270 '
1280 '
1290 count=4096:IF inputend-source<count THEN count=inputend-source
1300 IF output+count>finishout THEN PRINT "Invalid Sucomp output":ERROR 5
1310 FOR index=0 TO count-1
1320 POKE output+index,PEEK(source+index)
1330 NEXT index
1340 source=source+count:output=output+count
1350 RETURN
`
		},
		{
			id: "rsx", title: "RSX", source: `
100 REM testscn - Test Sucomp compression (RSX)
110 REM
115 REM RSX decompression
120 REM
130 REM CPCBasicTS-only viewer
140 MODE 2:INK 0,0:INK 1,26:BORDER 0
150 base=&4000:target=base:MEMORY base-1
155 OPENIN "!testscn.rsx":CLOSEIN
160 f$="TESTSCN1.SCN":LOAD "!" + f$
165 |SUUNPACK,base,23098,base
170 RESTORE 450:GOSUB 410
180 image=target
190 FOR y=0 TO 271
200 row=INT(y/8):raster=y MOD 8
210 IF row<22 THEN dest=49176+row*92+raster*2048 ELSE dest=(row-22)*92+raster*2048
220 GOSUB 340
230 NEXT y
280 CALL &BB18
290 RESTORE 460:GOSUB 410:MODE 2
300 PRINT "Normal display restored."
310 END
320 '
330 '
340 FOR column=0 TO 91
350 POKE dest+column,PEEK(image):image=image+1
360 NEXT column
390 RETURN
400 '
410 FOR reg=1 TO 6
420 READ number,value:OUT &BC00,number:OUT &BD00,value
430 NEXT reg
440 RETURN
450 DATA 1,46,2,49,6,34,7,35,12,60,13,12
460 DATA 1,40,2,46,6,25,7,30,12,48,13,0
`
		},
		{
			id: "emulator", title: "SUDECO machine code", source: `
100 REM testscn - Test Sucomp compression (SUDECO machine code)
110 REM TODO!
115 REM This implementation is for a real CPC or CPC emulator only.
120 REM CPCBasicTS cannot execute the CALLed Z80 machine code.
130 MODE 2:INK 0,0:INK 1,26:BORDER 0
140 base=&4000:destination=&C000:GOSUB 1010
145 MEMORY base-1
150 f$="TESTSCN1.SCN":LOAD "!" + f$
170 RESTORE 450:GOSUB 410
180 image=destination
190 FOR y=0 TO 271
200 row=INT(y/8):raster=y MOD 8
210 IF row<22 THEN dest=49176+row*92+raster*2048 ELSE dest=(row-22)*92+raster*2048
220 GOSUB 340
230 NEXT y
280 CALL &BB18
290 RESTORE 460:GOSUB 410:MODE 2
300 PRINT "Normal display restored."
310 END
320 '
330 '
340 FOR column=0 TO 91
350 POKE dest+column,PEEK(image):image=image+1
360 NEXT column
390 RETURN
400 '
410 FOR reg=1 TO 6
420 READ number,value:OUT &BC00,number:OUT &BD00,value
430 NEXT reg
440 RETURN
450 DATA 1,46,2,49,6,34,7,35,12,60,13,12
460 DATA 1,40,2,46,6,25,7,30,12,48,13,0
1000 '
1010 start=HIMEM-&43:IF start<=&7FFF THEN PRINT "Out of memory":END
1020 MEMORY start-1
1030 RESTORE 1070
1040 FOR index=start TO start+65
1050 READ byte:POKE index,byte
1060 NEXT index
1065 POKE start+1,0:POKE start+2,64
1066 POKE start+4,0:POKE start+5,192
1067 POKE start+7,25024 MOD 256:POKE start+8,97
1068 CALL start
1069 RETURN
1070 DATA 21,00,40,17,00,192,1,0,64,126,254,77,40,13,254,1,40,32,18,35,19,11,120,177,32,239,201,35,126,43,254,74,32,240,35,35,126,43,43,254,72,32,231,35,35,35,35,24,228,35,126,35,229,102,111,124,18,19,11,45,32,250,225,35,24,211
`
		}
	]
});
