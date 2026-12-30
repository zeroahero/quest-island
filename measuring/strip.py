# strip.py <out> <step ms> <pictures> <folder:first ms> ... : one row for each film, every row from its own first moment
import sys,os,subprocess
S='/tmp/claude-0/s/700540594863/scratchpad/film/'
def near(d,t):
    fs=sorted(os.listdir(S+d),key=lambda f:int(f.split('-')[1][:-4]));return S+d+'/'+[f for f in fs if int(f.split('-')[1][:-4])<=t][-1]
out,step,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);args=['montage']
for x in sys.argv[4:]:
    d,a=x.split(':')
    for i in range(n): args+=['-label',f'{d.split("-")[0]} +{i*step} ms',near(d,int(a)+i*step)]
subprocess.run(args+['-tile',f'{n}x','-geometry','200x+3+3',out],check=True)
