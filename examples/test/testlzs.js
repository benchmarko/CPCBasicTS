/* globals cpcBasic */

"use strict";

cpcBasic.addItem("", {
	defaultImplementation: "basic",
	implementations: [
		{
			id: "basic", title: "BASIC", source: `
100 REM testlzs - Test LZSS compression (BASIC)
110 REM
112 REM BASIC decompression
115 REM CPCBasic-keys: [32,"Space",13,"Enter"]
118 REM
120 REM CPCBasicTS-only viewer (low RAM is not executing BASIC)
130 REM On real CPC use ANSHOW3's DI and save/restore routine.
140 MODE 2:INK 0,0:INK 1,26:BORDER 0
150 base=&4000:MEMORY base-1
160 f$="TESTLZS1.LCN":LOAD "!" + f$
165 GOSUB 1010: 'decompress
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
470 '
1000 REM Decode LZSS data in place; preserve unread compressed bytes.
1005 REM Seven bytes of slack allow complete decoding of image.
1010 IF PEEK(base)<>77 OR PEEK(base+1)<>86 THEN PRINT "Not an MV LZSS compressed file":ERROR 5
1020 unpacked=PEEK(base+2)+256*PEEK(base+3)
1030 packed=PEEK(base+4)+256*PEEK(base+5)
1040 check=PEEK(base+2)+PEEK(base+3)+PEEK(base+4)+PEEK(base+5)
1050 IF check MOD 256<>PEEK(base+6) THEN PRINT "Bad MV header checksum":ERROR 5
1060 IF unpacked=0 OR packed=0 OR packed+7>unpacked THEN PRINT "Invalid in-place lengths":ERROR 5
1070 finish=base+unpacked
1080 IF finish>41408 THEN PRINT "Output exceeds &A1BF":ERROR 7
1090 inputend=finish+7:source=inputend-packed:destination=base
1100 FOR index=packed-1 TO 0 STEP -1
1110 POKE source+index,PEEK(base+7+index)
1120 NEXT index
1130 WHILE destination<finish
1140 IF source>=inputend THEN PRINT "Missing flag byte":ERROR 5
1150 flags=PEEK(source):source=source+1
1160 FOR bit=0 TO 7
1170 IF destination=finish THEN GOTO 1350
1180 IF source>=inputend THEN PRINT "Truncated compressed item":ERROR 5
1190 IF flags MOD 2=0 THEN GOTO 1230
1200 POKE destination,PEEK(source)
1210 destination=destination+1:source=source+1
1220 GOTO 1340
1230 IF source+1>=inputend THEN PRINT "Truncated back-reference":ERROR 5
1240 low=PEEK(source):high=PEEK(source+1):source=source+2
1250 distance=low+256*INT(high/16)+1
1260 count=(high MOD 16)+3
1270 IF distance>destination-base THEN PRINT "Back-reference before output":ERROR 5
1280 IF destination+count>finish THEN PRINT "Back-reference exceeds output":ERROR 5
1290 IF destination+count>source THEN PRINT "Back-reference overwrites input":ERROR 5
1300 FOR index=1 TO count
1310 POKE destination,PEEK(destination-distance)
1320 destination=destination+1
1330 NEXT index
1340 flags=INT(flags/2)
1350 NEXT bit
1360 WEND
1370 IF source<>inputend THEN PRINT "Unused compressed bytes":ERROR 5
1380 RETURN`
		},
		{
			id: "rsx", title: "RSX", source: `
100 REM testlzs - Test LZSS compression (RSX)
110 REM
112 REM RSX decompression
115 REM CPCBasic-keys: [32,"Space"]
118 REM
120 REM CPCBasicTS-only viewer (low RAM is not executing BASIC)
130 REM On real CPC use ANSHOW3's DI and save/restore routine.
140 MODE 2:INK 0,0:INK 1,26:BORDER 0
150 base=&4000:MEMORY base-1
155 OPENIN "!testlzs.rsx":CLOSEIN
160 f$="TESTLZS1.LCN":LOAD "!" + f$
165 |UNPACK,base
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
` }
	]
});
