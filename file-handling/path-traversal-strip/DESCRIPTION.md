Edge trimming looks like a neat way to clean messy paths. Walk in from the left and right, peel off unwanted characters, and leave the middle alone.

Border checks only guard the two ends of a string. As soon as a trimmer hits an ordinary character on either side, it stops walking inward and trusts everything in between. Combining trimming with extra decoding steps adds another snag, since decoding order decides which characters sit at the edges when the trimmer runs.

Linux doesn't care that the borders looked clean. It resolves every segment inside the path from left to right against disk, regardless of what was stripped off the front or back.
