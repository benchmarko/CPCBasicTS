100 REM testlzs headless RSX decompression fixture
110 base=&4000:MEMORY base-1
120 f$="TESTLZS1.LCN":LOAD "!" + f$
130 |UNPACK,base
140 remainder=0:quotient=0
150 FOR index=0 TO 25023
160 remainder=remainder+PEEK(base+index)
165 IF remainder>=32767 THEN remainder=remainder-32767:quotient=quotient+1
170 NEXT
175 checksum=remainder-quotient
180 PRINT "checksum: ";checksum
190 END
