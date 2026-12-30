// SmallTV settings page. ESPHome serves this as /0.js on its index page; it replaces the page with
// our own UI and talks to the same REST API (POST /<domain>/<name>/<action>) and /events stream.
const S = {};  // "domain/Name" -> state from /events
const css = `
@font-face{font-family:G;font-weight:800;src:url(data:font/woff2;base64,d09GMgABAAAAAC9sAA8AAAAAUiwAAC8RAAEzMwAAAAAAAAAAAAAAAAAAAAAAAAAAGiIbnAocKgZgP1NUQVREAIE+EQgK8VjkNAE2AiQDgxALgUoABCAFixgHIBu1SbMRFWwcAAj5XUJRlA3O0ChKBmdg8X844MYQ9MOyCwWhiGoyOuNzr84cWz1FDxslxl008Ufjv4FiCBWi2CgVokJ4Ymca27xAD+danG92t0rW1qZ+/dOf+gg9dk7K8/T70c5/smqoV9eQIJHMktcdQiJZ6sSdTqd59XwX63o+bVJMhwvxUfsF4sQTMUDb7GgTEbQxAxXBKCRaIlIsULFnRM7tnS7TRdTva9Ef++2zt2+i6EDn7/YTSAWiUPMaVrUk6R7NWant2d6xfNYkzAt5CPLJAs3a3ZdhLBwWOU+waQwYl6Wx9rX+X8f8MGcdJg/qVGn97DdAVEAWFCjtmBwN717nmIo8yRpBANz/Nice0uK9JcQjpLln1O8jV2ul3fkQbqIiaapiX6U8oEKPNircO9lJf9/cA271XzwA7SHvXlWEDAt/FYdUPpaEQS0iY6yOkDma1uzSQ/+iAGFq0UUh5WZ2r2Rmc2Rncy35mm893ylN3bmzuKKQCNuKqsZhFA6FEwjpkAjpsCFbK0D7TGTMj2VMbTft7tGPwk+ACNl5239Vvdnjdo5WREJCRCSiOT93zzQAU+DlCsRUMDXjmA0pgHhvPqFqHL98lScDkE9uNroAJAIskNMe33W7AA8hC/YebTm9HTV7xrOJmk3f3qxVyWiYlKvTrMOQ053rYle63r0YHyfZAlFxCSlZBWUNbV19nJPPhfsUU+j5TTw+OKgZWMFvmIwUfb3RL1kMC/qs9TvcbwoBEdzvnfyJ7kD5ntHQ0DWBaXUzPvEGgYkvr73aiqA3H/TmdjE/VoO/gLVnq+F8x3LxkD8CqzmAjr355JfR6mD+qbIetk/P+e3O+f53X2PiTv19YKsyU8veyC5mn8h63W77ijmDLw/iK3FKfJf7hJ/zXkmXCbhp3VOwgVkEiv9ZECT3WeIvOhIGpavcreFoRPH8JaQjtBRXjlvr3doJYfEzYd8RTOvyi3+Rx70yIlcdyYtpr2b/3Zbu6i33kwFVy2Tuk470NfZ5V+fXHMnB/wSqJKZybo2kcriqvzg6I5+7k5loiEOJswTNb8z9X2y6ow53INuxtC2xtI6KZuniZxR/for1eq+fx6NDVaS1OpA94uoSEVZ+1j/hr7VIW2vz2oXkLyoDYboCRvi/CvzYBd78JXKOBCG6LvLp6obXDI2UCkpfVnP2kZBaGYKM6lYeaERPmdauac3R2SWCZVf4i50cysjMB+iqSOC8uwrVrO5Nf9UfF79JabvZx71N0fALJFL00FqCiSksweHUxZ75WDN/+Q/61JaJmxDg2GPcw6Ch2+V/6RoysqS8opSyIVkjRrSNGdMxb17XkgGcZdFkWosY3jbMiBhmG9EiQAXWS/GBJSWBNB/KQFkxIUZZRVVNTh2g4fJA59ISiCAADrBZJAbMAKPbmG0HpjjHiWEb7NMURitmDq/PH9dleMVgPSLA0NHLhXmMlLSMLDBLYM+kzXBcxAaNGOAE9lDSpX4lPJCrwNo6loNjBl4nzhndIqrL8RTZK0GxQdjIXJBu3TRN8nlsfjuItJo+7JjWwlvLb906JXLACK0ixasAYexwA8LIZkvR04WcAuavx7WizXRspmtzPZv0bTRsW1YxiMfBNeuaE0JugEe39rRGE6AvtVXgbfXg8tHodIGNV0H1kle+aULgEhTfdXH68wPA+I06D/o/TNvXvYHtMLIYB46euht/db+icbTzrwe9IEwcJUHznGGsbofLMT4sAVGnnaoQTJgImNw6Uu0CSBoyY/DIevkaXVY99L5j9fu3GzZrGVpm7eShDnKJboARdOr2nxMTX/QgcBq4jNeVb0OKTUHPSKYMD4sSmVipVVBQaaioMRgIcYnoSFjxmQlogbD8D0jzDZGtiFvW2ononydFrCP4DPge7y1wov04cCJSH0fhtb9xMSD9qY4IUlQTdCjCgiYjEAG4ukRgzcryZ52GjkP7psX98mv57LCkonhRCdo/GhMTgQ8i4QjJhYX44hx0YmB8YkA6iuKHjvohvbmUb0xAi9fk+aFqAUlB8fns1MSyPGoBBpNPzM9G0yJR8ZH+yAgXmdntIct7tpAT5/lmM9gQbGCwf0BIKIOWiQtQ3jEoyNtrOhkWFBIdEhkX7OPnO2u4xREflBccdvecYGFKSfocNLVK2Jzw69fhMrgiCz3QvV609Nxggk8Grj/DwGITPlwyiEAvRXYwbm8IAGm2iKzPJ7+8/4+CdYyszxHLTxDVmzP17G751i4Z3I3tcx6Bd3/AFUlkOvrlv0qIi1kZ3/43RqILAGGVqLZxSbEuYFtty8aX+Eq5R/5nNLVA2KCcc3pCQ/Lus54heqHpj1QB6JiNmsAQ41B4m1e3wkYTRliX3QuqDZ49bcx9I6nVxAkWVJ2ZlLKWRyUA9O3qhOIM/v6mVpII6135rHdHQRRe4I8jRVasPaklzQ2i+mXNsN2CZ2sGXjWdwQBdc4rZH9gQg3a1HB084FoF4eyMu1bGOKsRBpAHjFtscd0vNAjUhQHMDs7YSHpq4UQPbMymmvigOKnnLo5R8M2v7tO7OwjW22sVFMtV4K7BtWcNqQkAcyk2m7NkYOqsXRKAmsKJCYcqgeTbSD8VKor8HUzjPsHB62HrQ8XsJvZVnssjLL3E8bqJXcXrhRb2UMHHJbz2uJIYlI2eLRGC6d39ZWeEQYwPv4mDmnGwjudihzwiPeiz4tRwxDkQONWEzSCuuBuFSDQtQAcyG8zrFedFwJ59GICYZcEbf/zAxp5Cl4xIFYrvQR2293GU31+wFSzjGpMKPoswiQobk0QXqbmoGqOSwg1nHXAGHePzbtfNSW6YZuSkNFYD5zCH4SxmWVrIJe0WHqjTejfPyvXKsEMyhVIh9kS6egZArfEVCszk0ZSmnAF9KWRRvXFNsSFLZXhBTGGescYOKQ36Pm9yd6MUB53YaO3Cj19mupKZvje+oyHFtzKNsDcwfQSEjbTtUtcTFgmJ49RemMIT6Arvgcec+ZStT/GVwjMQgM9ubazg4tLSLV5M99lGLz9g6qAs6l7RtSXFh+bcfcM1GHnjU+dAAeyq0aSodsuEorwPjjQZwR0DCyrQ/XYNf0/r0mFPC8ZIEHBRxR5KNko3zlA0xUW8KCxTQ3gAxEWvTBvl9oP8JU2cjro34hKxRW/SUkYmqxsqqmKXCtXpsJzO+K3Yohn5ed++TULBFBix8Rq0au4LbFLKYqiOcWf/B78EO+2370UgpGnSu0uKLUHjmXW+3P0Gy5/h3U/mV3zczoiX4ynqtbK5bGkPDj0vPkpONj/FEfqNxTy0niQrYukshuQaH2W5IgjNa1f7TG7uxrm7hS5CaMaIVuR9JRBDcSNxEbAFhQHqi7oCnz9vLYJb5HqzmcWXjwHElgOKoEXQTIHQLRjL4Jd2V9hOx/D3tzUa340S4s/JIyH75Yf3AdyJkYWTu+GN8pTSK3UvxsN9rT51bNOwrJQoou7l+7lsZqEQ9aXP30j+Bji39AjDoTJYjFGGxMfh09fvl8y9M64CGEGydhKbzhyWvO8cPLrQI62sVON2UumWCPZNbrOSm0kj5lyIHYY5lfgq5b3s9++iY1THUPC/VHu5VEh4JHIc1h8j9XOhSCj50MA8cAHOoxEWEo7OgvKzMQ0YBbaRSGpmGYAPWkFdZNFFwQDXwUYKDrecbs1ZkidhjKt8FqulqpDc+hIFOeq0XNhVi/BjkTwxkonSz/95roNDRMVJ22dyxWF6sBLWZRpBYTI0ylgTswqOybQo7dBWBJKYzEVXQpuxxdwW0dLqcbZayTiLZAWpIq7azfCDRMcqn9MNkz4NbvvXlDgsZSGFFG/yxZZmiVlJAAsc/xlzfHJP9fuJGhqsgikfvk72avtX+3ayUK1E2mmsSFoUm8pyUWY7Y8kiltccrp3MqskRNZWlQ0z6s+tiVeqfZwEHCAHggBtZU0tMWs3ahcViC+lrjMZBNDrwXdiiSs7dtOHMwYfURoVV6KCFA7q/GAJVm3kIIvr4H5RqfYELCOENtR4RTU4JaKVaQlcFDa4oyUm87kvu62B35AfQ+fNNffC9vRNYsRrHG+qnkhZX19oVayl4wP12AzWCtr4QnChmFWQZfeRs3vQ32Sr41dVi5Xyk2b2KAcn6BncUVNqUDsKqpcCzgFVcKYvmlg9Gc9vOXCJHy0FeAuJfywMomNqFQfzKjIrITey0Xcx1VYCNoHIRQbUmsi9seE2heVfLkv63eBoDbL4pPZZSRw71sffeEKM1mSUQc5X/ofp0gn7F+fznWH7pwFRIsUobyBDXNBmdLlDLpoe9F5ipQDtpjn/FSCNAgPNW2XMyvOmxQRjEq6ow1aMX9XAJRZDufe/vL0WxQTynW7ZywXhuFEEMTzDKzneuxTob8SjquQ/s3CVpNHNcjDKwiY5ezlarWkoVUO7VtUyRb8ZGWn/oQgCfSsIZTc6aPLTAW9bmANS+iskSoJv8nmBjKMoe7WJhK+bvFqhEx/xRnPgrR/h7PRY8fIZoge1m8eK2bNZvzz22sy6jCdq6eI3hVVrMZ+bpq4etjMdqZpy9OnpSXdfH8AJVMkXLDP1tiFjCYzxzmupZq2rPKu7QOrlGg7MmYYUfNlQIB3LR7BG2vNJ/nN3lc1NYJseS2tJdwrUwRh6r5iVOFtP8vr5galVrEHW5OLcn5o1lqVyWmCHEyWL/0x1YeshAP1Gc+aPNvgnVhmgc0uLLX/iJryO6tzQgSx+BgD+acz/4VJGGREyevuLejCVMjs3QTDXHxMz3cxSoNvXnuDV5DU7c+5+QRAnbUVdbQpws+5CP1K8sEIV+rpJzeIEfs5LJfZoNAjJce6XDbzQe8pcBSC1LqdzjVnmOHeoPDxlHhvMicApdzMetHa++N7MK9Wpb7ULCHIIttGOPU2N+gpuL98JProBWrVZhwOBFJT0SuJsprlAFtjB9DR6/oJQHPhuRE6D5IEZUrl5RlR7iwwvIbhIdwskbYwI5jJpq/61pNkN+/u9V9YypHGwgcbPN4+zsO6ySykEd7OKoP8RAlXcbREElQ9jcM+ygYCf0/OCj0Cio2OSUxl4ce/x3cgIUOcXSfibxDnhdQKncENnGVPJU0Gqak4cRols2GSFQqPXRx2qu1B40XgwF/8k098q3vmARRXusgOE4YLyzAA0DBIUllev5Sfmf9FKgrbuboiYys2+y9+gmDem5PKr20G0CKNuoyF8fs8s5y7uC5+H61uukZuPHDlOJqQZGbGrDgz4O1etJtEERpcjoH9Z6CoA9XBmHuW9Lz0M3EO3zylsAVxr+/t/Fp8pX1cTk8lNxZlYuxxd+kCjWHWkjnXZs95A/Z2x6Q1s1QVy76dfSRSJ+VPbmb5j3lfhGtdAAkAhHRXaa3O1H//SZy+8fxMJf6cnneNcNYX0vx1olDbS8jqygVzS5IHGPQ4avImPbMwX/j+gIZuZtPh1iz9D8t0sI/xiZZ/EwMmwbsBurON6QG5cJXxX+Xfym6GWIqt73TmAsrIUPRZRJH6VkpW4JDKePeq4VhVkwlXFYGeOWf6KBKXzggS0fBXf4O+1mtAKhp1AO2UP0Y1UBObfcZj3GEdCErgTUySTwXvFK/EU/iZu8XR692vOQFB18sqhiyCUua6imfgXz2XsT2OBqnE7JiGPPRZ1X3A2iea+SZb3CgnSlNzfzYVwQbHxF37zQzD0LJLx8D7PNmkPMZGQTowSIV8AYvAibqz7FqJl5Zl44UvZ67eWhNGDfw+v+7+jofmGRlHOYyYeDWEmZ2Vw8XhXaSKMHtKcbuDm56fJoQUHCuEWlMALrinrkwchL9J/o35D3zNrMsSHvRc14DMK7ejsbduo9N+L7M1wEaYMD1LSU2SS3Zp6ubtH5iy7Bjf53/g9AAJAGccYYSI4HLQXBbhek0x8hspH5VDw7+jkifGWPCck/KzrEB9ozIcsCAiYAJsxQ9tNMsBY1SGe+mhxXOlfvR8pQgXk05yD2M/W2FN7wbh/6sXPI26/v7QZ/gKYDgPPhf2ACtWvOvOBxXKvLrDLPgjM8O5zry4ImpWi9Gs8mQVRi75R7GvYMXcZsn899dmcwD1h92HQ6e8WSzck1KNxasod0jbjcXGlxXnn4IMeev7lRp87iJaSRE3yB4FdP2R4UEehBthamLh24HX07iomZRejrk7W/vVgAyrHQPmA+U//Q612Z4IZ6jxxajzUYi4MzTOhyWPzq07u9/l7gQ3Edzoe2cIB4Zgfk10mEXU+q3eo411Kj+ASPT9VXQnsZZcXelobCrLTZ1GT/KOgYzVJ9YpsBWkNGBlyN4lpArSIoB7nOP9t1B8yFl4tSkINbWIywKwhFj6eChliPcCsjBKEnnlumzgQP4mS4crwx5RsUnVYlK0nLzqWGjDlJ8E1mu5mSOrl7D6/MMSFkQFDMqnWBDgyOsn4ZnrlQAugLpdBL6jsDeP1v/5NmRzs8fVKHWEhD3DgnFheihVWKUeWmVJmKttdG3Uet1vdVdQtem3qUvWx3lmrtFVdRZ37mOZyuyEWuKzT3/HPocZ7nsOoW+iCrxWs5AITpXPg5/ObILshv8i4yccrmVwwQiMPPFeesR6KuiqicFkHn5AzjrQrvoumJNSjAr3FzYL8CdJzFPuReIq8DRfP2s7BJNAMMExPH9SZvSNkcPx3iIAy8FduEW87an74tusecOQNZq0Miaj/05T0IhPOdEE/1QOoVkONxBm05SBta0/NxtWkDGSNpa2I0/T99gIq4bonyLwtxYXsjhyK6Qit7AR28DRdhA9hM3cGgfgZ8LhkXenSZOMWH1ouBPRu1gH6g94gW04CdssKiLyqdh82HlccTDYmPok2wCq2wFRNwA9ZgI7TM1kE/tM7avdt9QAfFT9qggUcmsPMr6b1lE7zJOEoh1EGDNMNHmQveGn2EPHpU7rUbs0TU6pUtX5YvnGK9nhlmvpm//FXdcoWu00HeZWSGdZaY7Hll4o5y5oFKU+aiWwHcCEADeFN8r35XH1q7VtKj76Cqh9/hubf0dasunqycCOV4/JEBj+AuXG+HbQ04uRUDK2ngB9E0RsRIKoWDKw2JPwLz1PYI0I7e1cbNEVKebfnrL4Im9N43rd8n+nJwUfZm44lPrGNvA5sODT3hCDnL3MDINTYLOEDljtdPvJUb0ZjFyhTiP32TVXn0S3SdtSFnt1uj1XbJKG/ZVfhVR5M06m2gIQmrCzHQbpQTvu64bo8FNSXy1tyIHWSLBqsdVSekqVV5bXnDhIEk5wzEWXGHS/3q1onqTF2bMhfXuISG3f06xbPCGtITYk3zdpfnKPrhFpn5tSpWVHwC7qTQKy8Q017WoUgyQhGAQzHWYmdJXfY0tmaIR+bmV7PYdD5Bhs3MXhiNCtb/I8A1tWTdrGier2sd2vpM2qXeH7csKmH8wRaLxLf2mAtNUWlEfgoOAwpPhTniTpVNWYST5bayLaPuUyQA0v8Dy0NDNi50a3W4Pbf3fQ+lY3A3X4imAELgwWoUNqGPWdf0ebVBWPSjs7wnBa4F24yn8TI7s3YmIAIwm5fxMgBE2WPvrM+exo8Hr4VEMwrQOM1/tQU8baoWfk2y9W5c3dDsOX+vH+0tfDFJEDSmTgL14HqxIBvncU3wBi23tu7n2SQ6BrdTDW6vRxcAPbHSVgSmxND8Yc7QFnJCMdb6pcBF76xUoCN2W9oHGV/hfkTX7TgbeSn6i6ivQ99FjUM1X0SpsJEbhAoplxNIOF35qhIE4FF+P5Vc0e4wV6CBupOEoUZo4hwJjnjtixnkVOiuvy9yzGJcM4wU0LvyI3GXttu5t0dYotfEDGF70a4EMEw4e8YWQ7aFrQtpWA/y3z4cg0708Nxsy/h9WBtOkBGceKEbOHQUXtN9tmuH0Q36aafEpvjqcEYd2U3tyXHeOZjhSK6IMZ+WeM+36jPWUmSjlYv2iUaTql89LRwurH7neWdWV+xXAdlt7GmifCJbiRemMVjzDpXH1kZD1M3yycoNthVgefZrsplaRWmgtJf0hlMdSeexRe4ITqIu1ZSo+H4wjpOuydSlCF9f6YhzZZa/3Xyu74uSNix0lLXV0wHDSp7X10cQp6o9Eicg83JFT0HBJeThe1EQNIcezntaHGtT7ZBr2NjO0D8KdUNn5Yy2diHSeiqY13yw2eeye0kLkhyAzn7eDCJoZEPF+X5RrW2getzWI7Z3xJAhcsgkz0E5GE5mXmzq4LXf8Rq1dbGre2rdl9T+DIUvNfYXPCl0QZnOK2uhf+N38MsN+qvEmmPPXDkV01FNcPYUtEYAgq/DQxtMlZ9ftuaIiqoSWFTeF2bWSnoUNHWTEE6CX0LdP68GlZ+tR5+OTxjnY4BqjBVb1ScagEHEt/xI797JmOGAEvBDCVPHnkzNEifpgrMaDlVY7m569/EPx5m1SVziK3BqEW6G09Jr3z+HGH4JW8nEonQs+w6BpE7aAfPIJ0IigZKZR793lp+gtSy9WGz/e3Gl588v55YNy3ltVSncXwZysVlNKVQVEWdhECNr+XxmGieiNZ4F/Mt9+sz/mWJBSnUYs/1Yh+leb7/5xY3xRWZjlATvnWbmnPXOoGXIkzcjXwSvMNc9PrZD9wO1kc/y5X/bfoVhhrM8fZdfOU4akCIxWgQSjRKgXL3jqoLcmLEQrlv3Xf3AJ7v3D///+vSd9359Cb7TKLO8KAd1MycLWmfe97FfsvqRbmEILoGMPL/RbpmcLiQpXJ8zXZ7cFg38QUjWueW/tAIBPoULfOHE2KqgAz2DYHFm5Jvf0XuEfQVjrF4VTNxo0bx/pndK0RIjxP9+tZ3RSLa/Wv2pyBSYjHElYQrlLwwgFafuCt088ORzLV2e9a8I6gxsQWlwJ0YQswjM6Qe/uR3HrP1jB39SL7358d7+Yfexd7Un/t4ILbp03bisbvID/bTHgxMhtqtuz2yemNv9hjv7sEQfJk1JWKL4JwSTioPjar9OTmq0hZ+yTkbWmIqzUuhvNb+oTgvEhFbmtOlzudgpfNJNZlQKozGPy7TSvoDeuOkETa3hbf0jT1wi5Y5T/8kBltX8prDsWatHyyE+J9VXR496YF0vuce+Eh+nZzWhHjd52/8nyFDEltsUVdDZr8061CPxPhVd9abvIIGndJUI1m5+bV6PdtcIgYyr8ZG2/21zdq9r/ja4wIBqWdRRQrfP+G50nzhfqrcXzAqIHbUsbC/47KZa2HXrpDeu57+3DNUZyKUae1a+trVRJ29oBFw/XsiPaLt4wTRQ9x5vfjhM9WNvUTfu3PYk8rr4pGxB2Bqv8QUB8mTyfNQeFKXFfxk7gT2HvhNok9Gri0jmghJ6uZNEKqokUHQkanFVZQmQfSnvLFFJs3D0dMa5XYVP7F7gDZCP5OiCFJo8aULEKY9r7R+dYBdr/SNP1mkcSMKEzevAWpAT4rTeI3tHwZ07jdj61LT/cyj5gmzuk7FKRiVLVTK3hVUqlsvKJXVFXqpqdYo+GphuPt+ea+7sq8t4d6IR8kI+VDeso8RfC0bryCDxpHMe2c+sW2KlV+xl78bFLF13RgsTTBF8oFny1B3xI37Hrk7tUvvabY3Ego9P3RbfxM2riKdTdZkkfvjAPkIwuaJ5HU/fuVGm3B37ZnsRpEsMcNoxSnBqTw25GpkP+0vfnttLLeFz04YDTkArk9D2ZckiMG7CBJYADZoGbo+TuYEiFiH2zyrHJGyj62Hd6G5eHRS50iQMWHVjtwOy6qsheEtinkgYDt26tglW2OZDrqlcIGvZXpL1+eK3tq0peX2OBN/rnjaybYzg3JlysPmMsC2YyxpeSD2DRMcbYyU53wJL9u/+MVBGvNBxr2Onf/dn07btzxZc8H0XNX30aftBagY3SotV5AozWhTUUqaSk+gurjZNAbirXrt8l7HLHP5yjBF0FC3LhsqqIWr2ZL7u3QvgL6/t/PpRx2Bhc4Q2DRaKLhqXU7Jt7EyfT4OIW09XLMPhVCS5QKsrUEe/G4T012gHtNI6WID+07sV2zwHLbk5QMe22cpMcYRT52/22b7Z4Eq6pVye0VSW9UZUF1+AqfcP1U4EyAL8B0IKfKjnNvi+Cp0L+T2Fgz7tBQ1PBscHfktNVsXgczm4eHkRKVkvygFC4vqLVKIOIjdDhSlh2Fi0wJQ0XhgZv3UoeF/gCeRCReh5R5rW8Xjifx/7IvTic1dvmAP1wZmIGuCbNbquF/SyW6UJYoKJKCUEO7nOzIxo3wspLLXYlp/DixlWS4es9taxK0yn9WkeK1+aKidZCmUtlFJsFS80ZL0oaXdOc2mFhtoi6O7Y+bYIKCTXCRW8IaKhY7NdsL+yANyKDVROfMlU/aEdF7370GAvHunFRjSaCCJWjnKjvADRdCQgTPmroD3HXkpGNOPmJa9qihlRwM28lAm4HCQVmrft4DRs+6PNnxFo+azbQPr8ndsVXtktKxxmVrXXrbqe6N3y6s2G2aWbrbVP0+P20eCjyHjXAEk6us7Lc3Nrcc2msNv0NnIx1Rl+rEKB2gakQGlr+o6WtGHzGCnxSsn79LucGwnKPfJUAezoaKX+C82fMo+UUz8tQxmC1EEnv05fIuzAr090L12DY/eKaMWOYDcBp2TT+XbZasznPeV+9y37yqsebPI41H64oQrVk0KLi36KrUCOrsMB7eSiUi3QwPBlSvQ87EV0KUOYnOAXub/Ppq1wgI1Viag1E+Ot0C0zsA5qbfZGPSLvLm+cLDZIa/Opihi9DzdgeIOquwlrejjA1yVP+eoi6bEf/hcjtV6uxjAF7k61ic7e0HZVVFyWoz0nM+tqhY7eAknt0VIXK2qngvy6dlP31o3dHDOnXFB7YGJSSo2vy6LjGQQGkbb5FldP4a4AwBV3+W+dNPdBnru4JlRZnz+UTKNqGPnusBEQZX8ByZyQu/HgLkb4Kh22FsUVLiR9sQUuG/bW6DWDAk9nRhmQRBM4Yk+CmhmJY/RsOdRhD4K1XaaB3JJ3RYXedxDs5XlA8QcQHv2qBk4APBU28vdOKV+o1dhMNp1hZ4AS5OTVkIxJiA6C+DqlfSADvI8Rd30lAIIywAKge+TNtBa72SEzkDlw0S5AfOEArFm7DWg9rCQlhER1HGp1vkfwnrtNGfH23n3tex0VZzP+XRgh/uo6u6u6XhJLjLP5T2tLkK1FqyYpURttQTbObI7bRyYD4THR93PRfqCVSSa55fBO8CZcoVYhyZeD7NlfHwcdvxQKMmMXjlI3lad3Y4IvsaDq056/oFPlUoXIJ3JziFYcq8BMtIjXDrTAHkHultZRHxu5udbLDtKDkcyw2dce81WsX9VI4qcLawoMkYLIiKTgFAWRLa3F28haRkumYeviLVXlytFjy1bpZ7qGp3QJIv61PjpCpOVaJoEPufO23JaaKHGyjVCZMUlhUGglnLwikkS4Pr5q3L+fxxhMV/GzEw6lp6oT2YRfg7Wyjxi6ZsPlskHrPl7FnKOwoNYiu8JH9Sh5o/qurqMfGADSLCGicOZTG3gyfVzjadESDKx6Lavynzs9O2yTwXuMxJAn5z3VnH2nfad6hmy9COZIrVRgRBbWJDaJE/zU+uHU3LogPVRGytM7IzL42TK8LK3sq9rZ3754EOoHXU1bjMNSgPf3J5jURrZujYhVkUaim3MJNmY6VkzJyU/cOVCJOSKHp9Z0oOi7MGT/iWdL4WcjLmJ3BfbnhypDWotFY57TfqenCBCeKnR03QTDL/HAve26t5sXR158375WfTFzTwWQG9/8yRi/31k+gGWCrX13cF71klS6bc3s8KOXzaPr7w84v1/ZoA3Y+9nXO6fS3SRpjm3d7hf/B5FkLAZRgEvjpJWwKPlEdTxwrFvVktCaqMBa4kyyG5YbNZfajpYKWd4L2YEIU3ACzVtpVQhDxhH8Y+oP0bcwlDRfoW9yhKb52d2EFqjyV8AyW/4Xz+4bEhR02QzkKEmcbdHeO7XzZ/F8+zVBw0prne6IIfZWFZPaZ20ZPPSxeUssXhU+kSlwZfNi6L4bx5JifzRSkQmDTEpSZCxZk0/jSGQFSf3cECAfFX72MbL1/mxnwQbcKlR9NyVSi87pPmu1H2tZGn/wmXNg24NRx+s9VYEfx91NPho8/ye/SiMuZSuZRcKMZEkumcsFkL1bNfUbFC21ElJ1DtVUWkTSl+cD0hWPbijhZ7b/5o2WsZ++n8SRu5ksgbo5uai0KYNfrZkd+AiAeW52RIOoMN9qIRXpGrt1yjYnTJYxiNzX7BKk1YbyPAB1DL3VSeLS6lyq8U8UnrPRVUc+J6Ly6BN/eOwrM4kMYQ2VzpHUJuYX1aax7fLhzntAVlaKdo1VQyU5HbRia/NwRSlFXpF+K5gpy4tXZgg7bAZJjYGJjzLoihnmeY3+JnH3+ZgGSKOUSoN9U78j3mO3wXgViog6iv4O87fvx2ckmwda9bqBSoO+3ymzdzUCW1/gt0Jc8o+TnHeMigyyKCX9fzmZEboFzyOEbg+tW1r+UNLR/0TQs7lNg2vlKHea6aa0ph2B6iGbjlCstOQWmAesosISvS0XeP8Ci6SKy3M7RGKdk4knSmRZAB6y9YAOQbtimu9O7yK6CRKDd/Ky7OX/q6vWsFy04JXBnLHiv/QlOGZVti21DPoLTEe9BUHeyKvHamn+woYkN1mQXzb2uXY4xXvJLDovV4Ua59p16VwSn1CT1ZrtTBN8qSXbGbrCXzZwk2kRrjhXUUdpXR6Zk3mmAQBfrYaBFaRFphTR1zbEO0Dcs8dDb0H8USLNUjLUA8d7y3KFcu0AS8DOn+VBCjbBnfQEyzfbBWUTEleTCslM26DPrHpux7us8jQg0GNA+2upY3LEy112nPCQ+oRIQPBP3lZ08B6WI3U+2Os7FFV0+i8Kjyqpo4Cq10Hbds9RH6O7+xouTCeE6Efr4Ontt3nrUiq/5V/UvjW+xgA4OGivWEv+r9w3J+5f23Rdo+nioKYle9mNO0t325dtfQXAd7EywgKNiaq6vrW6wSqqD7mjMSW3h93H9KS+yr5beJVxXnrRfAvgpYz1YxruyuObpZ31bHajxffU9P7inppcmnjPgUKBK7LMTObhlUQhDvh3/+n8ghosz0JLOFzI82OsX/Ud0y8+2TuYniXNqAcY6+8WJsnwjCx/23DX5wDqigu57iDBmYZ0pOIEZ2MQyaKWIeXErcZC2Cuyvco2KshEnr/DjzYiyFgxDswpLQhSXxhlJzhZjGhTfuJydcdUioQ/OCxUgeCb4vpJfYM5zZO9r8mT0iiKNbBJ2ghKaSNw8J2a0lFfyVqJbHUhLkB062mADM+Xdo/yJSmrbak2MamRl7ysq9mUXBpnFzDJKC/LcZ36gIV++WFdtC/l2uP+ohSTSSkAPXO4pWjvsvsZXvQ1GFkY6cnrKGG6XXv6rT5A6+YfBqVi5G+hwaAfwnsjxWhb/rDfRnuvkEAMlLqk92F0MUpoheh32yJ/ef8lXh9SD30irwvZexToFpAANgNeq62rfr7gCRjnHgb2JxYE2Xn+J9GH4NQmuILZyv7xg0mvUOWBUM/SOZ3wH5wPgm1bUUyABj/NcXwLVfu2FDoQUXnVTxNk/ZCaBuQRSN4M3L0YswnyAX2kzqttRahOmC1+scrnN79i/9NwoDjskBSOs361hdxgTpx89yfoiZk+YBaW2Va2A0WAgnO1Vslz0UJAuw6AJrzOcnjtfgbTgKyXxvxrsUdWlupOzQzM9BwJxpyphXC9qEFbCRkmEWudDz+JnkE7YBg7fJvnUaGA4CZbrsdMaPpGY1II5vJ0SGvQpF9X1cOiMxeDwgKBjetw4D5iFa1W3C4OFQQowBiOfwGDbICSAOItQLwhFtF4JMfu4rTQthK7g5xlR6IiL4S8h8mLHtLIBq3lraNXWK6wJf+ENHmJpUB6Tllo6Ig4aT3jv8pqSqugq33nHTFQ8jLnq80etj1+9HwcsD2jpZQsKPJsp8OPoHH3d2G7bMS8HLOcM+rTqLe8ru5ci3wZKFByUDnK8O7KEPO40fu90FXMpsnNLLCOdJzGABh92d070R+gnvve0Myih0HVS52X9zzwPfuWnQdUEESolYYxt1Lj+ZcHIBpX6gLHFj0UqpykXtx5l4B7LwGb4YMsjEEqJgLwq8em6WUc6o9EJ2XBssXFzEbkb531vOqGfrjk1R0sNVSCYiAb1spu5PWrWmUHo+uu1pUNaNtkQOL25h5x78+j1m/PjDYA8k+a04bzGvKOIyKuDl0g57Vvy4ZA11j+6PK+mSEHoP/ufwlpyKMViLO8T+4bg8ujPd5VxUrkUFgGfAlBTix+PIdNXBNUD6SuxVVI6qWDZYsRQsNgphUNjdsiVZEtJcmqd3jAN9lC5KDZcrTor0Yotybt0zVTle27F9jQhCYdCpxql/CI3DwKl3Py5s2v3v3zyl97vqOUi8pKS2ihZPP693be3//+vmtbj8ysx/v7RS+ThctSxSV8k5L+ReBVVjuB51Ip2ZMjUn3PhvluA7dngpJ1ZEg5zhJ3S43S6TmhYWTrxgm1amSax/kIl5KTdDWDAM/snQCI0Sn7UhUv93b/vePGMingRVXrO7/WnXlP/k294PCKvUm7ThZG3+wqHYtk77t+fIuz/MhqlYvpCPbDr+kVtA5Yjpt9QW5tcLufsLWxOyKyEMVMXdfz7Mumlal/xVeXXE+GqxTbF2ovFFQoJ5IcpKvP96Qw9pt+IpSMMuxFqSG1GrpHxsYKFqFYQACSNEtfm3uvrTUVLBobncosGkOcU8+qru4/UFJuXGbr+9SclBqJ/mhbMZXO5ylqzn713wjnHUE+j7xhKJOSS2HurahY00DhsamYxH+RwUfIWW2lG5LFENyGYfyUS4FEqVZpEusRugElgxuiJJKIMkMqFJJNlBjxSa8ToxTpWdlaILjBatmutixqLKZ1W2Tmij18+6jabN+2y2r/DXvjREgihhDi7g9NgwINbdpBBMcFnyW36oM4oVbV58e4IV2UrprcFKtMyK9bRZDDYMBnx/+SiuQeSht/MaKEZj0Gruv2pXcm/t2O55fpSwgAHbEtJuyec/n69Iyr//eTH/t3X2DAcOjQ3u0YTPoV/9eQ0U+Az/O/n4Cfm2jsP/J5qBJGpoARHGAAf8yxo6seMUeEJz/87+rOLFo7W5j21qapF5mDenveWnvcWvkbJUylw1KdJbpdk7qXrX1v2OKCbXW5cvYXJddbJUz49IjHTznnrJcVXj8vOQ947YBsAnSun5GsWi5g8exTj1He9gjnfa1YlY6FfC79kwyYnUELTyrDzbZW5szltn5OGl+55P2IW9f6OkuW2R9h/yU/zeDtWJ4kWyelVtsUvH6Viod0REip59NeW31/U5rnxpKmNK1ws8GyQ1QdsZSHh95cs0188se5IrNXxe+Xgr3db+dhn84OiRlnlw8KU56P5xPdqc4fuyz98JWcf6Sc9wzGAWjVTMKkEia0Qdy6TyhhtoyH0K3Mm2cPqz8Tuxnc4ac+sH7WSWLAHSZwYSw0hT5u+YAh1saBNQBEMmXPS87zjUTTfs0mphTSe510KZUPU2rFUyEt8TMijZeZLm3dKZeOyZmT7inPLemZ3G9kYJ5oGTLJ9IKURchnMYCvbJulhnBcGDHHHf1xUbOcvk6ztvBdD4FCOvLARxc27l1X6olVYr3XxELEw0sDjUyBi5cEvTRjOREl7GEWPZW4sevzDhJDeLtwGou2exW2Ubyzzvu0GfFKixOVFEfTygT6EV9qe5dEeiETTO6R302z/azv2ks3L0U/FEsFU8kCsRQF4pucAB3gbCbSTrvng2a4TJQVbh0TzIF6XALB67Kv9zpEa1CaHb0rdLOnB0RxF3btT4MBk4HORNj3ifGFLAbZymAxJ/hs6ggRJownSjFQSGSABfZLAXI+Nx+XAtV7FtjeoGAyyewW1TZobWg4o+iZHiPlNpUeihSMwvdVOFRHD1eKx5HvECV60ZIoie1Gdw6+jxemu6u5iXzuRcbiEg4IfFCDmLC71uTpVSY/ajKs+bwmvTsvn8itUQU+cWkOA2VBgUtBJAkhoOu6D/fdpTWp8Xafk9voFQ10Wn+9YA5vG5TFletwZB2llT83NPb3wZaqKgA=)}
:root{color-scheme:dark;--k:#0f0d09;--p:#1d1912;--e:#3b3327;--w:#fff3dc;--d:#b3a78f;--y:#fec11a;--r:#f0563b;--g:#6fcb75;--a:22px 16px 24px 18px/18px 24px 16px 22px}
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;background:var(--k);color:var(--w);font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
h1,h2,h3,.btn,button,nav,.face,.chips{font-family:G,system-ui,sans-serif;font-weight:800}
h1{font-size:26px;margin:0;line-height:1.1}h2{font-size:22px;margin:0 0 10px;line-height:1.15}h3{font-size:18px;margin:0 0 6px}
a{color:var(--y)}:focus-visible{outline:3px solid var(--y);outline-offset:2px}
#side{position:fixed;left:0;top:0;bottom:0;width:232px;padding:26px 18px 18px;display:flex;flex-direction:column;border-right:3px solid var(--e)}
.logo{color:inherit;text-decoration:none;display:flex;align-items:center;gap:10px;font:800 27px/1 G,sans-serif}.logo i{font-style:normal;color:var(--r)}.logo img{width:48px;height:48px}
#tabs{display:flex;flex-direction:column;gap:4px;margin-top:28px}
#tabs button,#tabs a{display:flex;align-items:center;gap:12px;width:100%;padding:11px 14px;background:none;color:var(--d);font-size:18px;text-align:left;text-decoration:none;border-radius:var(--a)}
#tabs svg{width:25px;height:25px;flex:none;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
#tabs button:hover,#tabs a:hover{color:var(--w)}#tabs .on,#tabs .on:hover{background:var(--y);color:#0b0a08}
.links{display:flex;gap:4px;margin-top:auto}.links a{display:inline-flex;color:var(--d);padding:9px}.links a:hover{color:var(--w)}.links svg{width:19px;height:19px}
main{margin-left:232px;padding:30px 34px 60px;max-width:1240px}
.tab{display:none}.tab.on{display:block}
.cols{columns:2 400px;column-gap:18px}.cols .card{break-inside:avoid}
.two{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(300px,1fr);gap:18px;align-items:start}
.card{background:var(--p);border-radius:var(--a);padding:18px 20px;margin:0 0 18px}
#upd{border:3px solid var(--y)}
#tab-clock{grid-template-columns:330px minmax(0,1fr);gap:34px}#tab-clock.on{display:grid;align-items:start}
#tv{position:sticky;top:30px}#tv svg.ant{display:block;margin:0 auto -5px;width:170px;height:56px;fill:none;stroke:var(--w);stroke-width:5;stroke-linecap:round}
.set{background:var(--y);border:5px solid var(--w);border-radius:42px 34px 46px 38px/38px 44px 34px 42px;padding:20px}
.set img{display:block;width:100%;aspect-ratio:1;background:#000;border:6px solid #0b0a08;border-radius:26px 22px 28px 20px}
#faceNow{font-size:28px;margin:16px 0 2px}#faceWhat{color:var(--d);margin:0 0 14px}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px}
#styleList{list-style:none;padding:0;margin:0 0 14px;display:flex;flex-wrap:wrap;gap:7px}#styleList button{padding:7px 13px;font-size:15px;background:var(--e);color:var(--w)}#styleList .on{background:var(--w);color:#0b0a08}
.faces{display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:18px 16px}
.face{background:none;color:var(--w);padding:0;border-radius:18px;font-size:16px;text-align:center}
.pv{width:100%;aspect-ratio:1;background:#000;border:4px solid var(--e);border-radius:20px 16px 22px 17px;margin-bottom:5px;display:block}
.face:hover .pv{border-color:var(--d)}.face.on{color:var(--y)}.face.on .pv{border-color:var(--y)}
.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0}.row+.row{border-top:2px solid #2b2519}
.row>span:first-child{min-width:0;overflow-wrap:anywhere}.row>span:last-child:not(:first-child){display:flex;gap:8px;flex:none;align-items:center}.row small{display:block;color:var(--d);font-size:14px}
.sl{display:block;padding:10px 0}.sl+.row,.row+.sl,.sl+.sl{border-top:2px solid #2b2519}.sl b{float:right;color:var(--y)}
a.btn,button{background:var(--w);color:#0b0a08;border:0;border-radius:15px 12px 16px 13px;padding:9px 16px;font-size:16px;line-height:1.3;cursor:pointer;text-decoration:none}
button:hover{background:#fff}button.ghost{background:var(--e);color:var(--w)}button.ghost:hover{background:#4d4334}button:disabled{opacity:.5;cursor:default}
input[type=text],input[type=date],select{background:var(--k);color:var(--w);border:2px solid var(--e);border-radius:12px;padding:9px 12px;font:inherit;min-width:0}
::placeholder{color:#8f8573}
input[type=range]{-webkit-appearance:none;appearance:none;display:block;width:100%;height:28px;margin:6px 0 0;background:none;cursor:pointer}
input[type=range]::-webkit-slider-runnable-track{height:12px;border-radius:6px;background:linear-gradient(var(--y),var(--y)) 0/var(--v,50%) 100% no-repeat var(--e)}
input[type=range]::-moz-range-track{height:12px;border-radius:6px;background:var(--e)}input[type=range]::-moz-range-progress{height:12px;border-radius:6px;background:var(--y)}
input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-7px;border-radius:50%;background:var(--w);border:4px solid var(--p)}
input[type=range]::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:var(--w);border:4px solid var(--p)}
.sw{position:relative;width:54px;height:32px;flex:none}.sw input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.sw i{position:absolute;inset:0;background:var(--e);border-radius:16px;pointer-events:none;transition:background .15s}
.sw i:before{content:"";position:absolute;width:24px;height:24px;left:4px;top:4px;background:var(--d);border-radius:50%;transition:transform .15s}
.sw input:checked+i{background:var(--y)}.sw input:checked+i:before{transform:translateX(22px);background:#0b0a08}.sw input:focus-visible+i{outline:3px solid var(--w);outline-offset:2px}
.row[data-pg]{justify-content:flex-start}.row[data-pg]>span:nth-child(2){flex:1}
.mv{display:flex;gap:2px;margin-right:2px}.mv button{padding:0;width:32px;height:36px;font-size:12px;background:none;color:var(--d)}.mv button:hover{color:var(--w);background:var(--e)}
.hint{color:var(--d);font-size:14px;margin:8px 0 0}.ok{color:var(--g)}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.grid2 label{font-size:14px;color:var(--d)}.grid2 input,.grid2 select{width:100%;margin-top:4px}
.acc{display:flex;gap:10px;flex-wrap:wrap;padding:4px 0 12px}.acc button{width:34px;height:34px;padding:0;border-radius:50%}.acc .on{outline:3px solid var(--w);outline-offset:3px}
#updSteps{display:flex;gap:4px;margin-top:8px}#updSteps i{flex:1;font-style:normal;font-size:13px;text-align:center;padding:3px 6px;border-radius:8px;background:var(--e);color:var(--d)}#updSteps i.on{background:var(--y);color:#111}
#updBar{height:10px;border-radius:5px;background:var(--e);margin-top:6px;overflow:hidden}#updBar b{display:block;height:100%;width:0;background:var(--y);transition:width .5s}
.petbars{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.petbars label{font-size:14px;color:var(--d)}
.petbars span{display:block;height:12px;border-radius:6px;background:var(--e);margin-top:5px;overflow:hidden}.petbars b{display:block;height:100%;width:0;background:#5dbb63;transition:width .4s}#pet_fun{background:var(--y)}#pet_energy{background:#4aa8e0}
#petPanel{position:fixed;top:0;right:0;bottom:0;width:min(390px,100vw);background:var(--p);border-left:3px solid var(--e);z-index:30;padding:20px;overflow-y:auto}
#petCanvas{width:100%;image-rendering:pixelated;border-radius:18px 14px 20px 15px;margin-bottom:12px;background:#5a4a86}
@media(max-width:1060px){#tab-clock{grid-template-columns:270px minmax(0,1fr);gap:24px}.two{grid-template-columns:minmax(0,1fr)}main{padding:24px 22px 60px}}
@media(max-width:820px){#side{position:static;width:auto;border:0;padding:16px 16px 0;flex-direction:row;align-items:center;justify-content:space-between}.logo{font-size:24px}.logo img{width:42px;height:42px}
.links{margin:0;gap:0}.links a{padding:8px 6px}main{margin:0;padding:16px 16px 110px}#tab-clock.on{display:block}#tv{position:static;margin-bottom:24px}#tv svg.ant{display:none}
#tvIn{display:grid;grid-template-columns:minmax(0,46%) minmax(0,1fr);gap:0 16px;align-items:center}.set{padding:10px;border-width:4px;border-radius:28px 22px 30px 24px}.set img{border-width:4px;border-radius:16px}#faceNow{margin-top:0;font-size:25px}#faceWhat{margin:0}#tvMore{grid-column:1/-1;margin-top:14px}
.faces{grid-template-columns:repeat(3,1fr);gap:14px 10px}.face{font-size:15px}
#tabs{position:fixed;left:0;right:0;bottom:0;z-index:20;margin:0;flex-direction:row;gap:0;background:var(--p);border-top:3px solid var(--e);padding:6px 6px calc(6px + env(safe-area-inset-bottom))}
#tabs button,#tabs a{flex:1 1 0;min-width:0;flex-direction:column;gap:1px;padding:6px 0;font-size:13px;line-height:1.2;text-align:center}#tabs .on,#tabs .on:hover{background:none;color:var(--y)}}
@media(max-width:350px){.logo span{display:none}.card{padding:16px 14px}#tabs button,#tabs a{font-size:11px}.row{flex-wrap:wrap}.row[data-pg]{flex-wrap:nowrap}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}`;

// [option name, description]
const FACES = [  // same order as the screen's "Clock face" list (face number = position)
  ["Stock", "time, date, weather"], ["Picture", "your picture behind the time"],
  ["Analog", "watch hands, 6 styles"], ["Words", "\"it is half past ten\""], ["Retro LCD", "Casio-style watch"],
  ["Terminal", "green shell prompt"], ["Ocean", "tide = minutes, boat = hour"], ["Flip", "split-flap cards or nixie tubes"],
  ["LED", "old alarm clock"], ["Matrix", "falling green code"], ["Weather", "the time over the live sky"],
  ["Moon", "tonight's moon, sunrise, sunset"], ["Pomodoro", "25 min focus timer"],
  ["Sun arc", "the sun crossing the sky, daylight left"],
  ["Calendar", "tear-off calendar page"], ["Hourglass", "sand runs through the hour"], ["Orbit", "planets circle the time"], ["Plant", "grows, and reacts to the weather"],
  ["Radar", "green sweep, glowing blips"], ["Pixel pet", "Mochi eats, plays and sleeps"], ["Lava lamp", "blobs in your accent colour"],
  ["Pie", "hours ring, minutes slice"],
];
// faces with styles: [select on the screen, its options]. The Style button lists them (like subsnip's Theme menu).
const STYLES = {
  "Analog": ["Analog style", ["Classic", "Minimal", "Numbers", "Roman", "Railway", "Neon"]],
  "Flip": ["Flip style", ["Cards", "Cards vertical", "Nixie"]],
  "Ocean": ["Ocean style", ["New", "Classic"]],
  "Picture": ["Picture style", ["Normal", "Big"]],
  "LED": ["LED colour", ["Red", "Green", "Blue", "Amber", "White"]],
  "Retro LCD": ["Retro LCD style", ["Classic", "Backlit"]],
  "Lava lamp": ["Lava lamp style", ["Classic", "Ocean", "Galaxy", "Toxic", "Sunset", "Mint", "Cherry", "Lemon", "Ice", "Fire", "Grape", "Gold", "Bubblegum", "Forest", "Midnight", "Peach", "Rose", "Lime", "Coral", "Mono", "Rainbow", "Accent"]],
};

const ACCENTS = [["Yellow", "#fec11a"], ["Orange", "#ff8a1a"], ["Red", "#f0563b"], ["Pink", "#ff6fb5"], ["Purple", "#b18cff"], ["Blue", "#3da9ff"], ["Cyan", "#2ee6e6"], ["Green", "#4cd964"], ["White", "#ffffff"]];

// [page number on the screen, switch name, label, hint]
const SCREENS = [
  [0, "Show clock", "Clock"], [1, "Show weather", "Weather", "animated sky, temperature, wind"],
  [3, "Show GIFs & photos", "Gallery", "your pictures"], [6, "Show countdown", "Countdown", "set it up in Your info"],
  [2, "Show air quality", "Air quality", "AQI, fine dust, UV, pollen"], [8, "Show rain soon", "Rain soon", "rain in the next 2 hours"],
  [4, "Show calendar", "Calendar", "this month, today marked"], [5, "Show year progress", "Progress", "day, week, month, year"],
  [9, "Show weekend countdown", "Weekend", "time until Friday evening"], [7, "Show fact of the day", "Fact of the day"],
  [10, "Show word of the day", "Word of the day"], [11, "Show device info", "Device info", "IP, Wi-Fi signal, uptime"],
  [12, "Show stocks", "Stocks", "set them up in Your info"], [13, "Show currency", "Currency", "exchange rates"],
  [14, "Show reminders", "Reminders", "birthdays and dates"],
  [15, "Show world clocks", "World clocks", "time in up to 3 cities"], [16, "Show message", "Message", "your note on the screen"],
];
// page order as the screen stores it: hex digits, pages left out follow in number order
const order = () => {
  const o = [...(val("text/Page order") || "")].map((c) => parseInt(c, 36)).filter((p, i, a) => p < SCREENS.length && a.indexOf(p) === i);
  for (let p = 0; p < SCREENS.length; p++) if (!o.includes(p)) o.push(p);
  return o;
};
const showOrder = () => order().forEach((p, i) => {
  const e = document.querySelector(`[data-pg="${p}"]`);
  if (e) e.style.order = i;
});
const move = (p, d) => {
  const o = order(), i = o.indexOf(p), j = i + d;
  if (j < 0 || j >= o.length) return;
  [o[i], o[j]] = [o[j], o[i]];
  const v = o.map((x) => x.toString(36)).join("");
  S["text/Page order"] = Object.assign(S["text/Page order"] || {}, { state: v });
  showOrder();
  setText("Page order", v);
};
// world clocks live on the screen as "City|lat|lon;City|lat|lon" (it looks up each UTC offset itself)
const world = () => (val("text/World clocks") || "").split(";").map((x) => x.split("|")).filter((x) => x.length === 3);
function saveWorld(list) {
  const v = list.map((x) => x.join("|")).join(";");
  S["text/World clocks"] = Object.assign(S["text/World clocks"] || {}, { state: v });
  setText("World clocks", v);
  showWorld();
}
function showWorld() {
  $("#wcList").innerHTML = world().map(([n], i) => `<div class=row><span>${n.replace(/</g, "&lt;")}</span><button class=ghost data-wc=${i}>Remove</button></div>`).join("");
  document.querySelectorAll("[data-wc]").forEach((b) => (b.onclick = () => { const l = world(); l.splice(+b.dataset.wc, 1); saveWorld(l); }));
}
// reminders live on the screen as one text, "MM-DD what; MM-DD what" (yearly, so no year)
const reminders = () => (val("text/Reminders") || "").split(";").map((x) => x.trim().match(/^(\d\d-\d\d) (.+)$/)).filter(Boolean).map((m) => [m[1], m[2]]);
function saveReminders(list) {
  const v = list.map(([d, w]) => `${d} ${w}`).join("; ");
  if (v.length > 250) return false;
  S["text/Reminders"] = Object.assign(S["text/Reminders"] || {}, { state: v });
  setText("Reminders", v);
  showReminders();
  return true;
}
function showReminders() {
  const now = new Date(), y = now.getFullYear(), today = new Date(y, now.getMonth(), now.getDate());
  const next = (md) => { const [m, d] = md.split("-").map(Number); let t = new Date(y, m - 1, d); if (t < today) t = new Date(y + 1, m - 1, d); return t; };
  const list = reminders().sort((a, b) => next(a[0]) - next(b[0]));
  $("#remList").innerHTML = list.map(([d, w]) => {
    const t = next(d), days = Math.round((t - today) / 864e5);
    return `<div class=row><span>${w.replace(/</g, "&lt;")}<small>${t.toLocaleDateString(undefined, { month: "long", day: "numeric" })} ·
      ${days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`}</small></span><button class=ghost data-rm="${d} ${w.replace(/"/g, "&quot;")}">Remove</button></div>`;
  }).join("") || `<p class=hint style="margin:0">No reminders yet.</p>`;
  document.querySelectorAll("[data-rm]").forEach((b) => (b.onclick = () => {
    const all = reminders(), i = all.findIndex(([d, w]) => `${d} ${w}` === b.dataset.rm);
    if (i >= 0) { all.splice(i, 1); saveReminders(all); }
  }));
}
const $ = (q) => document.querySelector(q);
// ---- live pet: same sprites as the screen (smalltv.yaml, face 19), drawn in the browser
const PET_SP = [
  [["...XX..XX...", "..XXXXXXXX..", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", "..XXXXXXXX..", "..X..XX..X.."], 3, 3, 8, 5],
  [[".X........X.", ".XX......XX.", ".XXXXXXXXXX.", "XXXXXXXXXXXX", "XXXXXXXXXXXX", "XXXXXXXXXXXX", ".XXXXXXXXXX.", "..XXXXXXXX..", "..X.X..X.X.."], 4, 3, 8, 6],
  [["..XX....XX..", "..XX....XX..", "..XX....XX..", ".XXXXXXXXXX.", "XXXXXXXXXXXX", "XXXXXXXXXXXX", "XXXXXXXXXXXX", ".XXXXXXXXXX.", "..XX....XX.."], 4, 3, 8, 6],
  [["...XXXXXX...", "..XXXXXXXX..", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".X.XX..XX.X."], 3, 3, 8, 5],
  [[".XXX....XXX.", ".XXX....XXX.", "XXXXXXXXXXXX", "XXXXXXXXXXXX", "XXXXXXXXXXXX", ".XXXXXXXXXX.", "XX.X....X.XX"], 0, 2, 9, 3],
  [[".....XX.....", "....XXXX....", "...XXXXXX...", "..XXXXXXXX..", "..XXXXXXXX..", ".XXXXXXXXXX.", ".XXXXXXXXXX.", "..XXXXXXXX..", "....X..X...."], 3, 4, 7, 4],
  [[".XX......XX.", ".XXXXXXXXXX.", "XXXXXXXXXXXX", "XXXXXXXXXXXX", "XXXXXXXXXXXX", "XXXXXXXXXXXX", ".XXXXXXXXXX.", "..XX....XX.."], 3, 3, 8, 5],
  [["X..........X", ".X........X.", "..XXXXXXXX..", ".XXXXXXXXXX.", "XXXXXXXXXXXX", "XXXXXXXXXXXX", ".XXXXXXXXXX.", "..X..XX..X.."], 4, 3, 8, 6],
  [["..XX....XX....", ".XXXXXXXXXX...", "XDDDXXXXDDDX..", "XDWDXXXXDWDX..", "XXXWWWWWWXXX.X", ".XXXXXXXXXX.XD", ".XXXXXXXXXXXDX", "..XXXXXXXX..X.", "..X.X..X.X...."], 3, 2, 9, 4],
  [[".WX......XW...", ".XXXXXXXXXX...", "XWWXXXXXXWWX..", "XWDXXXXXXDWX..", "XXWWWXXWWWXX.X", ".XXXXXXXXXX.XD", ".DDXXXXXXDD.DX", "..DDXXXXDD..X.", "..D.D..D.D...."], 3, 2, 9, 4],
];
const PET_C = ["#ffa0be", "#8cebc3", "#8cc8ff", "#ffe678", "#c8a0ff", "#ffbe8c", "#f0f0f5", "#ff8278", "#ffc832", "#9a9aa4", "#8c6446", "#c8823c", "#e6cd96", "#3c3c44", "#d2501e"];
let petLocal = 0, petLocalUntil = 0;  // a reaction shown right away after a button, before the screen reports it
const shade = (h, f) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(h.substr(i, 2), 16) * f).toString(16).padStart(2, "0")).join("");
function drawPet(t) {
  requestAnimationFrame(drawPet);
  const cv = $("#petCanvas");
  if (!cv || $("#petPanel").hidden) return;
  const g = cv.getContext("2d"), [sp, col, egg, lights, react0, baby] = (val("text_sensor/Pet state") || "-1,0,600,0,0,0").split(",").map(Number);
  const hr = new Date().getHours(), dark = lights || hr < 7 || hr >= 22, react = Date.now() < petLocalUntil ? petLocal : react0, tick = t / 100;
  const wall = g.createLinearGradient(0, 0, 0, 150);
  wall.addColorStop(0, dark ? "#26203e" : "#5a4a86"); wall.addColorStop(1, dark ? "#26203e" : "#5a4a86");
  g.fillStyle = wall; g.fillRect(0, 0, 240, 150);
  g.fillStyle = dark ? "#4a2c1c" : "#a2643c"; g.fillRect(0, 150, 240, 50);
  g.fillStyle = "#000"; g.fillRect(0, 148, 240, 4);
  const nightSky = hr < 7 || hr >= 19;
  g.fillStyle = nightSky ? "#131529" : "#8fd3ee"; g.fillRect(16, 40, 56, 46);
  g.fillStyle = nightSky ? "#f0ecd2" : "#fff096"; g.beginPath(); g.arc(56, 54, nightSky ? 6 : 8, 0, 7); g.fill();
  g.strokeStyle = "#000"; g.lineWidth = 4; g.strokeRect(16, 40, 56, 46); g.fillStyle = "#000"; g.fillRect(42, 40, 4, 46);
  if (sp < 0) {  // the egg
    const k = 1 - egg / 600, wob = Math.sin(tick * (0.2 + k * 0.6)) * (1 + k * 5), ex = 120 + wob, ey = 118;
    g.fillStyle = "#5a3c2d"; g.fillRect(94, 158, 52, 5);
    g.fillStyle = "#f5ebd7"; g.beginPath(); g.ellipse(ex, ey, 26, 34, 0, 0, 7); g.fill();
    g.fillStyle = "#c88cbe"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(ex - 12 + i * 8, ey - 8 + (i % 2) * 14, 3, 0, 7); g.fill(); }
    g.strokeStyle = "#50463c"; g.lineWidth = 1.5; g.beginPath();
    if (k > 0.5) { g.moveTo(ex - 10, ey - 6); g.lineTo(ex - 4, ey); g.lineTo(ex + 2, ey - 8); }
    if (k > 0.8) { g.lineTo(ex + 8, ey - 2); g.lineTo(ex + 14, ey - 9); }
    g.stroke();
    $("#petMood").textContent = egg > 60 ? `An egg! Hatching in ${Math.ceil(egg / 60)} min` : "It's hatching!";
    return;
  }
  const [rows, er, el, ex2, mr] = PET_SP[Math.min(9, sp)], S = baby ? 4 : 6, asleep = dark && !react;
  const bob = asleep ? 0 : Math.abs(Math.sin(tick * (react === 2 ? 0.45 : 0.15))) * (react === 2 ? -14 : -5);
  const px = 120 - 6 * S, py = 158 - rows.length * S + bob, hex = PET_C[Math.min(14, Math.max(0, col))], body = dark ? shade(hex, 0.62) : hex;
  g.fillStyle = dark ? "#22160f" : "#5a3c2d"; g.fillRect(120 - 5 * S, 158, 10 * S, 5);
  g.fillStyle = "#000"; rows.forEach((row, r) => [...row].forEach((ch, c) => ch !== "." && g.fillRect(px + c * S - 3, py + r * S - 3, S + 6, S + 6)));  // outline
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === ".") return;
    g.fillStyle = ch === "X" ? body : ch === "D" ? shade(body, 0.33) : dark ? "#96969b" : "#f5f5fa";
    g.fillRect(px + c * S, py + r * S, S, S);
  }));
  g.fillStyle = "#1e1e28";
  if (asleep) {
    g.fillRect(px + el * S, py + er * S + S / 2, S + 2, 1.5); g.fillRect(px + ex2 * S, py + er * S + S / 2, S + 2, 1.5);
    g.fillStyle = "#fff"; g.font = "bold 14px monospace";
    for (let k = 0; k <= Math.floor(tick / 6) % 3; k++) g.fillText("z", px + 12 * S + 4 + k * 9, py - k * 13);
  } else if (react === 1 || react === 3) {
    g.strokeStyle = "#1e1e28"; g.lineWidth = 1.5;
    for (const e of [el, ex2]) { const x0 = px + e * S, y0 = py + er * S; g.beginPath(); g.moveTo(x0, y0 + S - 1); g.lineTo(x0 + S / 2, y0); g.lineTo(x0 + S, y0 + S - 1); g.stroke(); }
  } else {
    const blink = Math.floor(tick) % 40 === 0;
    g.fillRect(px + el * S, py + er * S, S, blink ? 2 : S); g.fillRect(px + ex2 * S, py + er * S, S, blink ? 2 : S);
  }
  if (sp === 5) { g.fillStyle = "#ff9628"; g.fillRect(px + 5 * S, py + 4 * S, 2 * S, S); }
  else if (!asleep) { g.fillStyle = "#b45064"; g.fillRect(px + 5 * S, py + mr * S, 2 * S, react === 1 && Math.floor(tick / 3) % 2 ? S - 1 : 2); }
  if (react === 1) { g.fillStyle = "#e6b45a"; for (let k = 0; k < 4; k++) g.fillRect(px + 5 * S + k * 4 - 4, py - 20 + ((tick * 3 + k * 9) % (mr * S + 20)), 3, 3); }
  if (react === 2) { const a = tick * 0.3; g.fillStyle = "#ffc21a"; g.beginPath(); g.arc(120 + Math.cos(a) * 56, 130 - Math.abs(Math.sin(a)) * 50, 7, 0, 7); g.fill(); }
  if (react === 3) { g.fillStyle = "#ff5a5a"; g.font = "16px sans-serif"; for (let k = 0; k < 3; k++) g.fillText("♥", 90 + k * 26, py - 6 - ((tick * 2 + k * 15) % 40)); }
  const nm = val("text/Pet name") || "Mochi", f = +val("sensor/Pet food") || 0, u = +val("sensor/Pet fun") || 0, en = +val("sensor/Pet energy") || 0;
  $("#petMood").textContent = `${nm} ` + (react === 1 ? "says yum!" : react === 2 ? "loves this!" : react === 3 ? "feels loved" : asleep ? "is asleep"
    : f < 20 ? "is hungry" : u < 20 ? "is bored" : en < 20 ? "is sleepy" : "is happy") + (baby ? " (baby)" : "");
}
const showPaw = () => ($("#pawBtn").style.display = val("select/Clock face") === "Pixel pet" && $("#petPanel").hidden ? "" : "none");
function showStyle() {  // the style buttons for the selected face, if it has styles
  const sty = STYLES[val("select/Clock face")];
  $("#styleList").hidden = !sty;
  if (!sty) return;
  const cur = val("select/" + sty[0]) || sty[1][0];
  $("#styleList").innerHTML = sty[1].map((o) => `<li><button data-sty="${o}" class="${o === cur ? "on" : ""}" aria-pressed=${o === cur}>${o}</button></li>`).join("");
  document.querySelectorAll("[data-sty]").forEach((b) => (b.onclick = () => {
    S["select/" + sty[0]] = Object.assign(S["select/" + sty[0]] || {}, { state: b.dataset.sty });
    post("select", sty[0], "set", { option: b.dataset.sty });
    showStyle();
  }));
}
// "1.2.0" > "1.1.10"; a pre-release like "1.1.3-dev" counts as older than "1.1.3"
const newer = (a = "", b = "") => {
  const p = (v) => v.split("-")[0].split(".").map(Number), x = p(a), y = p(b);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return !a.includes("-") && b.includes("-");
};
const val = (k) => (S[k] || {}).state;
function post(domain, name, action, params = {}) {
  const q = new URLSearchParams(params).toString();
  // ESPHome needs a request body on POSTs
  return fetch(`/${domain}/${encodeURIComponent(name)}/${action}${q ? "?" + q : ""}`, { method: "POST", body: "1" });
}
const setSw = (name, on) => post("switch", name, on ? "turn_on" : "turn_off");
const setNum = (name, v) => post("number", name, "set", { value: v });
const setText = (name, v) => post("text", name, "set", { value: v });

function sw(name, label, hint = "") {
  return `<div class=row><span>${label}${hint ? `<small>${hint}</small>` : ""}</span>
    <label class=sw><input type=checkbox data-sw="${name}"><i></i></label></div>`;
}
function slider(name, label, min, max, step, unit = "", hint = "") {
  return `<label class=sl>${label} <b><span data-show="${name}"></span>${unit}</b>${hint ? `<small class=hint style="display:block;margin:0">${hint}</small>` : ""}
    <input type=range min=${min} max=${max} step=${step} data-num="${name}"></label>`;
}

function showTab() {  // the page named in the address (#screens); Clock when there is none
  const t = ["clock", "screens", "info", "settings"].find((x) => location.hash === "#" + x) || "clock";
  document.querySelectorAll(".tab").forEach((e) => e.classList.toggle("on", e.id === "tab-" + t));
  document.querySelectorAll("[data-tab]").forEach((b) => { b.classList.toggle("on", b.dataset.tab === t); b.setAttribute("aria-current", b.dataset.tab === t ? "page" : "false"); });
}

function render() {
  const LOGO = "data:image/webp;base64,UklGRnAQAABXRUJQVlA4WAoAAAAwAAAARwAARwAASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAA9tYAAQAAAADTLQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAABimQAAt4UAABjaWFlaIAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZBTFBIFwUAAAEkAUmKyoiIhha2bWck6fuTsnts22vbtm3btm0bY9u2bbW7S93Vk9Kf/O9BYetbH0bEBECytu1488S2ZtbIGia1bbe70BJsrsBdgIfNKOPathl7CRExAU5s21abH+aoKAZHKj4DyYqmMZRpYHV11VW1rWLGZ//6qjIiJoD+R9XF30PZAztWneX40zm6HionpeC4ptGStbe5/lSeAfeujjacN1KSC04yAav2BsefRZQd+tLOWNIE/Lua5DwfZwCYVZfZ/xSi3aP74ykLec+dyWm99lgAZPm5tj+Bftg2w0LBf58sOXIeWm4BkPsusPF12SJRUDV6jeQUyH3kXguA3H2mziWubUJeq2H7u4eIyEjZfew+BSCzvp9g0p5I5aR3PX1QW4+GdHrOrQcAY7ifSVyRyEmc7hVU6tCTBgBVd7uNhzqskgAy37ip5KL9OAlAruvFZDs9DkAtDZSObEM2KQBNX3vyCK1EjuuaAJjTfAzkuTwKQFXffNC51z/0wicfn2grRg8E3ToRaQftMAHEr7CXTDiCbY6YrQDISE0skcxamd3n6YWcN42fPPTTJ68/77Q5GQDZhS2ohMLha9H5xLs/GL1kv4Hi5b5z9QKdKhWg0oloXAKA8VC/Fm6tOGe7k+5448dpO6JphRLK/ccU6BpTKFrG9s356ukbTlLzyfFa3r4kmlEofXqBns/9tSwur2mE91d6ap0SMrxPGAqsqakFHCfHSpDX/361lU8dHFPgVMkV/ShX73j7VlmqUCjk3zHckAZremo7kSMGLMuC9antdclj/DDYnaP/qsD1o8kDWfmsh4hsX5hMD6WTLSao2MlEJDrOT/Pcl83ni19EuS1/liwPVbO5rMa5ASIS/p7fZVke66YzmeHnvEQk/B8lFFifmsYwpd4IaUSkXWKC+an5N5NHGfM6CCL9asl1XzyUCciu9RCJshlZplv3T2xmeXMiorKhFs+161sulfjGRkSa/4EUz5XldcmjGl9zEpHWfYEF3kvj3Vme5McOIiLPAnCf669M81h112tEIriZ7Uh6XpIHKnosEdnuyjL5vbyTDCYk3yAicn6meH4XmYcdYFLhg4mE74EK8P7MUvsleMwtxwmyX11ugfl7gtIhzpIcGRKkd44qcH/1klvtVxzm9uMF6b2SYP/oJLTcwgKz7gISvt8V23M7WmzmQXqZTiL0u+K6zUazpRaP8T0R6QfXcV2a4R9rsmRXB4n0Q/ZZXCdyON+XHCp8kCDRfIsCc8AngLg5w4HszoM0rU09uH/nmKBzkiyQVWcL71CL66ObBDqsiQeZlTat5QTFdFcEUKcwU3Ko5j9uNXiDR3KAQtMtDtUwouNJy6Mm0/8qFyD7/RmG7K4Ly7pUW+D+HqICRCceYEh/EbQNzoD9uYMQc3iCwYz+4m+5RrFduBB7JAdU5Dx7vw2Kyb8titNhq8VD9gGbFM/fEjuO45hZ1ZF4wkibKkeZ2WQiFq6vKd+xZvGCV31E9sEbJcv3LC0O2VsffNLZF1550wM/SwC1z951wyWnn3j84X07tGnV3EVEZOt394sf/Tp9U3l1bW04ljDSVlH/x1nEeIXdT2cAc3GQSmpz+Vt06HPQ4UedcM7lN9y71wLU3rGjx0+euDSSRUeq/m8kkP7VXZo/6P4sC6gNnYKhshCHRkDK8uwBsO+wBNDlBQBWJsLNRIvTbh4jErPtD75LAxviw7Z2GCK04eawLgR8JOt5lYrovwoAVlA4IGIJAACQLQCdASpIAEgAPjEUiEKiISEXDRVsIAMEswBqIb0925Ezl6FW5F5h/0v5R+1X+NexP83/3b0cuo/5gP4z/Kv9r/jPeq9BfoAf0v+8dYd+x3sAftV6Zfsm/tV+3PtFZoB7gHqP/Vfx2/ZL1r783dr2O/cH/Aeyr0kX7N5Fvqb9m/Jv8vvhrvj94Xir8AX4p/JP7L+WP5ZceLkn97/zvqEewHzH+//2H9vv8B+zvsA6n3a7/T+4B/LP6N/g/yi9ZD+3eMl4P7Af8u/oH+f/wf7i/7P4T/8T/H/lz7dPzX+7/8r/E/jd9hP8q/pH+r/u/7s/v/4nf2m9ib9g2Tj+YiM/1nJHBiye1Dqevya2zimFbA4QOpVsXW8SGvzmeU0JGbzMwGAqfzuhU9bTUBkm5tmx+r7JE6Ul1NzecxA4TRkhw3MU1EZ6XW148Eya3bmpvE9Ji5nLpOySrF72bOdsma+Z0lPZ88oaxEcXhRl3Raf+ssj/LA4QAP76mdPDXosp+CwnN4D1iDvmlYwrazO0NtRrY7730BN+YjOgCI33YRLsuQPVggCl6z5xLMCVPYumPNd8PYrVdzpH8gNNcArOWNU4KwZDUcrcU5JOFhgXDK9Xf+dKoG4nHNPk379CRPq8/K2MLYF6pYFihTYpdAG222/4w17y7HbtQFS5cGUePqXfqUuHjMv0NdQXYjMi83dsYxRq3JPbqhOqHDYMP4IU9ag3eLf6u045ICEQJ/V0b3dbywiTJv6nptzDfzaI9FQqoAETESutqWOzRVUFz2qwCUF+LH37IigITD+R4zqCgsRQphIs1c2fkNAbqxxOd+kEG04NXxbZc6Ev0qrHfMrkQQW2DzlGXlx0D/EV+YCFxDSaNg/VekiDYtJqQ6+X6qbWXVRhZG0/eaNDpgjGxJ+SipF2JR576Tf9r6pEEfcyb2rb5g4C8kmmDDFON//8GYzybxFfUABxU9Hzch0I1/e4jDZ4svGaL3wXkBpPG9yHzeID5YsYrSG3Pn39TAnFx3kmlQc7Sah4YtZI9C5PwLYDsNsiSyeI+EFJ130I2yQ3+89Q1vXfJ+wgzWKIJ+l6+uNuPLsTLlVgircH9+dGj4bpQXB/25HEcoBgNPXxvcUNM3/A4mFhEs1bLP3pHyzSCSClI6q7guH114J63Phwf7uzTC2L7XPnmn+tH0xU4WRk1/kj3LsqU+gXo387mCwzQFVGuCa4e/n4o36Xv7hB4JlBAcai6J1nkEUgds5OnlFqnaGP26TynGVOtiAAZfrgUy+Bg2nAambaxXUtbOxsjN2b6II0YfEuvw/dG3yLALl/DHTA01eZd1MrKN8v5CKqMTR18KncYjWrPKo6DkGqNgYTadpGOOXHuga714tz8e6ow98Z4evGf2D+5mHw3WT09ZLsFf92sb/YzM52HXV5Xgc/cIme8jb5boAx+/mmDHj1fKrFUY8CYQsZy+23AuDhihRpqi1P8a+PP3E1dCoo94JVvosirn2uoHB/9Ydzf8iA6rX0xD3tawDueGZ/ZR/N+73aNhd2ZL+3qcnBr+tqsc37LcIr1qKfzkQNPr3ARvoG+70kc4TIugLzS9nHiMVf3rJKHFa8KEcKtMHL1a373sN95a0xgZ3S8pcjFCeweEQySg9SoAyNbfJ9uhotg+lNzKYEFt+uIOp9Z4zhivmF7uEDcf34jDY232dB0zjHA/+E18vp6rZgNDkEuUQdIfAUPgFt05dzOLvXFs/NWUwGi+0qVquqckYYqf6LTnmFa8nWFgKrCae1X6heZZ5mALiIJIA0FLqw5tyCqYo/TZkIm2BCF1wn6T557dfa0Um2KU0XXE334J6qnxJt7VeZDIlwGBLS4LfzTLnP9T8cCR1k+JbUf5Gv+KedJPBIorr78Io11/Qs5c+Mu/iNiVDo/PWzx6Jxd/dbecBEiLtTTVtfOgQpoPdvA9V5E4sn+A0pjLmiu7AyFlLFU+EKSVRE0AOQR6lp1Xw3bg9HKI4XTJFtP34kZUmb+RBHD9bwZWeuSd/vnRPbZxpv57+dsDk80hcaVsZ2SKOPCUP/GlsVpYDAb5SGuZ1nitX/GfBX89F3VICf4+YHHZCORkdib/VVlSjGV3DRvLNl+f27lNQzJB+eCRwxf/33y/SlB55X+2Y9Ojc9rvin8M8paUfLFgV2nhBS1ymogzJv4PYkb5lnA3WCFC3k6j72ysvxB4zQ9eCu579zmH+3INSmJ/MU2ces3vyfMltR7VxZz4pt4qAyjwCxfPpDMi4k+ZtyBA4LieAYiNXLj8Ju3lMLYhOfxNSpecP4MDyhAc5VaqbUWcy5WBRUSVEsPemYEhcKIbyV/8mOO8IxIEoXJtQDMzMgatmPK9BUb+nMxIe4G6jI5l3xKFeYW0Wjq/GXK4E0AtWd7CWWuxu6iWNr6RKX/e0lJkcZk//wOS5mPncdqjQ/NepMPdwooFRVSMAx6QT+q3awCg10Wpecgv/8IhaB29MJZHHq/nYDQtZ/+JCXdwO84iTegO5eSNOGOGSgfuX04U/RkFJRIIbNicfMat1esqBA1lg1jZLUPnxDh5x66u2nBsieNL0slJNp3QsdcLfizTBif49K1ls4mNvQkI6gQwP4uZYmhVSqRZyTQEmtKeS7/PEIKO9s6AMJKfsUEIFMsiC42t8839cqJhFwypYliYiqT3/Xs67IaIP/QTGxx2aeSVcllFs4LovwqlYwXF3IpAU9bX1vh+psCZaiTvfkZZIVNirhI8Ov7Q8KIeRffkrZIpVTDnNmDGVPvmYhgTjP+4du/pA1C3aNTthbiSMx9BCHwk7futduxwnNnNhhUCgrieteqeTSsqVerBZMEmOLgLI7BWr7fB2pM8PrE8Sd15+c0GJdQ7+8CUHpCDFOc6iqcjGjMrajjDPwNTacbXtPKyIjGIy6hS1RIrkILeLMcUnQvMpF2k7almYtDsuccLkuw1zgLP+TBjynoFPeU9IovdaLvxBtzY8EOyOrcjB8vfyofq4FTTYvpUSL2zXNKASTrI/AVf+Ro5/XSHLtpqWKgvPHcA1iNs3tPgwrU80sIl3GWLbD6CZXIwYvTn5cES7u1MMAkbuSs20/opg9Cb///uSuyzdKm82jzJlAFv/b3/3/5V/4i//QZ/t74/hof3/64+G7j//htX///enmE3IJVw8WZ7MMHA25dc3fLj9nSqXkmqsIFHsnBXf+wW8AAA==";  // the ripped TV, docs/logo.png at 72 px
  document.head.innerHTML = `<meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>rippedtv</title>
    <link rel=icon type="image/webp" href="${LOGO}"><style>${css}</style>`;
  document.body.innerHTML = `
  <div id=side>
    <a class=logo href="https://github.com/ddddaaaattttoooo/rippedtv" target="_blank" rel="noopener"><img src="${LOGO}" alt=""><span>ripped<i>tv</i></span></a>
    <nav id=tabs aria-label="Pages">
      <button data-tab=clock><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>Clock</button>
      <button data-tab=screens><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 2l4 5 4-5"/></svg>Screens</button>
      <button data-tab=info><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg>Your info</button>
      <button data-tab=settings><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>Settings</button>
      <a href="/gallery"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M4 17l5-6 4 5 3-3 4 4"/></svg>Gallery</a></nav>
  <nav class=links id=socials aria-label="rippedtv links"><!-- brand icons: Simple Icons, CC0 -->
  <a href="https://github.com/ddddaaaattttoooo/rippedtv" target="_blank" rel="noopener" title="GitHub" aria-label="GitHub"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg></a>
  <a href="https://gitlab.com/ddddaaaattttoooo/rippedtv" target="_blank" rel="noopener" title="GitLab" aria-label="GitLab"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="m23.6004 9.5927-.0337-.0862L20.3.9814a.851.851 0 0 0-.3362-.405.8748.8748 0 0 0-.9997.0539.8748.8748 0 0 0-.29.4399l-2.2055 6.748H7.5375l-2.2057-6.748a.8573.8573 0 0 0-.29-.4412.8748.8748 0 0 0-.9997-.0537.8585.8585 0 0 0-.3362.4049L.4332 9.5015l-.0325.0862a6.0657 6.0657 0 0 0 2.0119 7.0105l.0113.0087.03.0213 4.976 3.7264 2.462 1.8633 1.4995 1.1321a1.0085 1.0085 0 0 0 1.2197 0l1.4995-1.1321 2.4619-1.8633 5.006-3.7489.0125-.01a6.0682 6.0682 0 0 0 2.0094-7.003z"/></svg></a>
  <a href="https://discord.gg/gr4uwUyYTG" target="_blank" rel="noopener" title="Discord" aria-label="Discord"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg></a>
  <a href="https://ko-fi.com/ddddaaaattttoooo" target="_blank" rel="noopener" title="Support on Ko-fi" aria-label="Support on Ko-fi"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M11.351 2.715c-2.7 0-4.986.025-6.83.26C2.078 3.285 0 5.154 0 8.61c0 3.506.182 6.13 1.585 8.493 1.584 2.701 4.233 4.182 7.662 4.182h.83c4.209 0 6.494-2.234 7.637-4a9.5 9.5 0 0 0 1.091-2.338C21.792 14.688 24 12.22 24 9.208v-.415c0-3.247-2.13-5.507-5.792-5.87-1.558-.156-2.65-.208-6.857-.208m0 1.947c4.208 0 5.09.052 6.571.182 2.624.311 4.13 1.584 4.13 4v.39c0 2.156-1.792 3.844-3.87 3.844h-.935l-.156.649c-.208 1.013-.597 1.818-1.039 2.546-.909 1.428-2.545 3.064-5.922 3.064h-.805c-2.571 0-4.831-.883-6.078-3.195-1.09-2-1.298-4.155-1.298-7.506 0-2.181.857-3.402 3.012-3.714 1.533-.233 3.559-.26 6.39-.26m6.547 2.287c-.416 0-.65.234-.65.546v2.935c0 .311.234.545.65.545 1.324 0 2.051-.754 2.051-2s-.727-2.026-2.052-2.026m-10.39.182c-1.818 0-3.013 1.48-3.013 3.142 0 1.533.858 2.857 1.949 3.897.727.701 1.87 1.429 2.649 1.896a1.47 1.47 0 0 0 1.507 0c.78-.467 1.922-1.195 2.623-1.896 1.117-1.039 1.974-2.364 1.974-3.897 0-1.662-1.247-3.142-3.039-3.142-1.065 0-1.792.545-2.338 1.298-.493-.753-1.246-1.298-2.312-1.298"/></svg></a>
  </nav>
  </div>
  <main>
  <section class=card id=upd style="display:none"><div class=row><span><b id=updTitle></b><small id=updNote></small><span id=updSteps style="display:none"><i>Restarting</i><i id=updStep2>Updating</i><i>Done</i></span><span id=updBar style="display:none"><b></b></span></span>
    <button id=updGo>Install</button></div></section>

  <div class=tab id=tab-clock>
    <div id=tv><svg class=ant viewBox="0 0 170 56" aria-hidden="true"><path d="M82 54C74 38 62 22 47 9M89 54c6-17 17-31 33-43"/><circle cx="45" cy="7" r="4"/><circle cx="124" cy="9" r="4"/></svg>
      <div id=tvIn><div class=set><img id=tvPic alt=""></div>
      <div><h1 id=faceNow></h1><p id=faceWhat></p></div>
      <div id=tvMore><ul id=styleList aria-label="Style" hidden></ul>
        <button id=pawBtn style="display:none">Look after your pet</button>
        <div id=pomoRow style="display:none"><div class=chips><button id=pomoGo>Start / pause</button><button class=ghost id=pomoReset>Reset</button></div>
          ${slider("Pomodoro focus (min)", "Focus minutes", 5, 60, 5)}${slider("Pomodoro break (min)", "Break minutes", 1, 30, 1)}</div>
        <p class=hint id=picHint hidden>Uses the photo marked "on clock" in <a href="/gallery">Gallery</a>.</p></div></div></div>
    <div class=faces>${FACES.map(([n], i) =>
    `<button class=face data-face="${n}"><img class=pv src="/gallery/pv?v=5&i=${i}&n=${encodeURIComponent(n)}" alt="" loading=lazy onerror="const t=+this.dataset.t||0;if(t<4){this.dataset.t=t+1;setTimeout(()=>this.src=this.src.split('&r=')[0]+'&r='+t,800*(t+1))}">${n}</button>`).join("")}</div></div>

  <div class=tab id=tab-screens><div class=two>
    <section class=card><h2>What the TV shows</h2>
    <p class=hint style="margin:0 0 6px">They take turns, from top to bottom. The arrows change the order.</p>
    <div id=scr style="display:flex;flex-direction:column">${SCREENS.map(([pg, n, l, h]) =>
      sw(n, l, h).replace("<div class=row>", `<div class=row data-pg=${pg}><span class=mv><button class=ghost data-up=${pg} aria-label="Move ${l} up">&#9650;</button><button class=ghost data-dn=${pg} aria-label="Move ${l} down">&#9660;</button></span>`)).join("")}</div></section>
    <div><section class=card><h2>Message</h2>
      <div style="display:flex;gap:8px"><input type=text id=msg maxlength=120 style="flex:1" aria-label="Message" placeholder="Dinner's in the fridge"><button id=msgSend>Show</button></div>
      <p class=hint>Shows right away, then takes turns with the others. <a href="#" id=msgClear>Clear</a></p></section>
    <section class=card><h2>Timing</h2>
    ${slider("Switch every (s)", "Next screen every", 2, 120, 1, " s")}
    ${slider("Slideshow: seconds per picture", "Gallery picture every", 0, 60, 1, " s", "0 = one picture per turn")}
    ${sw("Gallery shuffle", "Gallery shuffle", "pictures in random order")}</section></div></div></div>

  <div class=tab id=tab-info><div class=cols>
  <section class=card><h2>Dates</h2>
    <h3>Countdown</h3>
    <p class=hint style="margin:0 0 10px">One big date with its own screen, counting down the days, e.g. a trip.
      On the day it shows TODAY with confetti.</p>
    <div class=chips><button class=ghost id=cdNY>New Year</button><button class=ghost id=cdBday>Birthday</button></div>
    <div class=grid2><label>What<input type=text id=cdName maxlength=24 placeholder="Mom's birthday"></label>
      <label>When<input type=date id=cdDate></label></div>
    ${sw("Countdown yearly", "Repeat every year", "for birthdays and holidays")}
    <div class=row><span id=cdStatus class=hint style="margin:0"></span>
      <span><button class=ghost id=cdOff>Hide</button> <button id=cdSave>Save</button></span></div>
    <h3 style="margin-top:22px">Reminders</h3>
    <p class=hint style="margin:0 0 10px">Birthdays and dates that come back every year. The screen shows the next one,
      and TODAY with confetti on the day. Turn them on in Screens.</p>
    <div class=grid2><label>When<input type=date id=remDate></label><label>What<input type=text id=remWhat maxlength=40 placeholder="Mom's birthday"></label></div>
    <div class=row><span id=remNote class=hint style="margin:0"></span><button id=remAdd>Add</button></div>
    <div id=remList></div>
    <label class=row style="gap:12px;margin-top:8px"><span>Public holidays</span><input type=text id=holCC maxlength=2 style="width:64px;text-transform:uppercase" placeholder="GE"><button class=ghost id=holAdd>Add</button></label>
    <p class=hint style="margin:0">Two-letter country code (GE, US, DE...). Adds this year's public holidays as reminders;
      holidays like Easter move each year, so add them again next year.</p></section>

  <section class=card><h2>Weather</h2>
    <label class=row style="gap:12px"><span>City</span><input type=text id=city maxlength=24 style="flex:1" placeholder="e.g. Tbilisi"><button id=citySave>Set</button></label>
    <p class=hint>Weather and clock time follow this city. Found: <span id=place class=ok>-</span></p>
    ${sw("Fahrenheit", "Temperature in °F")}${sw("Miles per hour", "Wind in mph")}
    ${sw("Rain alert", "Rain alert", "jumps to Rain soon when rain is coming within the hour")}</section>

  <section class=card><h2>World clocks</h2>
    <label class=row style="gap:12px"><span>City</span><input type=text id=wcCity maxlength=40 style="flex:1" placeholder="e.g. London"><button id=wcAdd>Add</button></label>
    <p class=hint id=wcNote style="margin:0 0 6px">Up to 3. Turn on World clocks in Screens.</p>
    <div id=wcList></div></section>

  <section class=card><h2>Stocks</h2>
    <label class=row style="gap:12px"><span>Symbols</span><input type=text id=stocks maxlength=40 style="flex:1" placeholder="AAPL NVDA BTC-USD"><button data-txt="Stocks" data-in=stocks>Set</button></label>
    <p class=hint style="margin:0">Up to 3, as written on Yahoo Finance, e.g. AAPL, TSLA. Crypto works too: BTC-USD, ETH-USD. Refreshes every 15 minutes.</p></section>

  <section class=card><h2>Currency</h2>
    <label class=row style="gap:12px"><span>Currencies</span><input type=text id=cur maxlength=20 style="flex:1" placeholder="USD GEL EUR"><button data-txt="Currency" data-in=cur>Set</button></label>
    <p class=hint style="margin:0">The first one is the base: "USD EUR GBP" shows what 1 USD is in EUR and GBP. Up to 3 after it.</p></section>
  </div></div>

  <div class=tab id=tab-settings><div class=cols>
  <section class=card><h2>Display</h2>
    ${slider("Brightness (%)", "Brightness", 5, 100, 5)}${sw("12-hour clock", "12-hour clock")}${sw("Week starts Sunday", "Week starts on Sunday", "calendar and progress")}${sw("Show seconds", "Show seconds", "on every clock face")}
    ${sw("Auto-update", "Auto-update", "installs new versions by itself at 03:30")}
    ${sw("Night mode", "Night mode", "dimmer screen at night, or off")}
    <div id=night>${slider("Night brightness (%, 0 = off)", "Night brightness (0 = screen off)", 0, 100, 5)}
      ${sw("Night from sunset to sunrise", "From sunset to sunrise", "follows the seasons, for your city")}
      <div class=row id=nightHours><span>From / until</span><span><select data-hour="Night from (hour)"></select> –
        <select data-hour="Night until (hour)"></select></span></div></div>
    <div class=row style="padding-bottom:4px"><span>Accent colour<small>highlights on every screen</small></span></div>
    <div class=acc>${ACCENTS.map(([n, c]) => `<button data-acc=${n} title=${n} aria-label=${n} style="background:${c}"></button>`).join("")}</div></section>

  <section class=card><h2>Screen care</h2>
    ${sw("Pixel refresh", "Pixel refresh", "every night at 04:00, colours sweep the screen for 10 min with the light off, so still images can't stick")}
    <div class=row><span>Refresh now<small>10 min, with the light on so you can watch it</small></span><button class=ghost id=pxNow>Run</button></div>
    <div class=row><span>Screen test<small>one colour over the whole screen, to check it; off again after 30 min</small></span>
      <select data-select="Screen test">${["Off", "White", "Red", "Green", "Blue", "Black"].map((c) => `<option>${c}</option>`).join("")}</select></div></section>

  <section class=card><h2>Backup</h2>
    <div class=row><span>Settings<small>everything on this page, not the gallery pictures</small></span>
      <span><button class=ghost id=bkSave>Save to file</button> <button class=ghost id=bkLoad>Load file</button></span></div>
    <input type=file id=bkFile accept=".json,application/json" style="display:none"><p class=hint id=bkNote style="margin:0"></p></section>
  <section class=card><h2>Version <span id=fwVer style="color:var(--y)"></span></h2>
    <p class=hint id=updLog style="margin:0"></p>
    <p class=hint style="margin:0">Made by Dato Datukishvili (ddddaaaattttoooo)</p></section>
  </div></div>
  </main>
  <aside id=petPanel aria-label="Your pet" hidden><div class=row style="padding:0 0 10px"><h2 style="margin:0">Pixel pet</h2><button class=ghost id=petClose aria-label=Close>&#10005;</button></div>
    <canvas id=petCanvas width=240 height=200></canvas>
    <p id=petMood style="margin:0 0 10px;font-weight:600;text-align:center"></p>
    <p class=hint style="margin:0 0 10px">Your pet on the Pixel pet face. It starts as an egg and hatches into a random pet (10 kinds including a raccoon and a red panda, 15 colours, rarely gold). It gets hungry and bored over time, and sleeps at night or with the lights off.</p>
    <div class=petbars>${["food", "fun", "energy"].map((k) => `<label>${k}<span><b id=pet_${k}></b></span></label>`).join("")}</div>
    <div class=chips style="margin:12px 0"><button data-pet="Pet feed">Feed</button><button data-pet="Pet play">Play</button>
      <button data-pet="Pet cuddle">Cuddle</button><button class=ghost data-pet="Pet lights">Lights off / on</button><button class=ghost id=petEgg>New egg</button></div>
    <div class=grid2 style="margin-bottom:6px"><label>Kind<select data-select="Pet kind">${["Surprise me", "Blob", "Cat", "Bunny", "Ghost", "Frog", "Chick", "Bear", "Alien", "Raccoon", "Red panda"].map((c) => `<option>${c}</option>`).join("")}</select></label>
      <label>Colour<select data-select="Pet colour">${["Surprise me", "Pink", "Mint", "Sky", "Lemon", "Lilac", "Peach", "White", "Coral", "Gold", "Grey", "Brown", "Cinnamon", "Blonde", "Black", "Rust"].map((c) => `<option>${c}</option>`).join("")}</select></label></div>
    <label class=row style="gap:12px"><span>Name</span><input type=text id=petName maxlength=12 style="flex:1" placeholder="Mochi"><button data-txt="Pet name" data-in=petName>Set</button></label>
    <p class=hint id=petNote style="margin:0"></p></aside>`;

  document.querySelectorAll("[data-hour]").forEach((s) => {
    s.innerHTML = [...Array(24).keys()].map((h) => `<option value=${h}>${String(h).padStart(2, "0")}:00</option>`).join("");
    s.onchange = () => setNum(s.dataset.hour, s.value);
  });
  document.querySelectorAll("[data-sw]").forEach((i) => (i.onchange = async () => {
    await setSw(i.dataset.sw, i.checked);
  }));
  document.querySelectorAll("[data-num]").forEach((i) => {
    i.oninput = () => {
      document.querySelector(`[data-show="${i.dataset.num}"]`).textContent = i.value;
      i.style.setProperty("--v", ((i.value - i.min) / (i.max - i.min)) * 100 + "%");
    };
    i.onchange = () => setNum(i.dataset.num, i.value);
  });
  document.querySelectorAll("[data-select]").forEach((s) => (s.onchange = () => post("select", s.dataset.select, "set", { option: s.value })));
  document.querySelectorAll("[data-face]").forEach((f) => (f.onclick = () => post("select", "Clock face", "set", { option: f.dataset.face })));
  document.querySelectorAll("[data-up]").forEach((b) => (b.onclick = () => move(+b.dataset.up, -1)));
  document.querySelectorAll("[data-dn]").forEach((b) => (b.onclick = () => move(+b.dataset.dn, 1)));
  document.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { history.replaceState(null, "", "#" + b.dataset.tab); showTab(); scrollTo(0, 0); }));
  addEventListener("hashchange", showTab);
  showTab();
  document.querySelectorAll("[data-acc]").forEach((b) => (b.onclick = () => post("select", "Accent colour", "set", { option: b.dataset.acc })));
  $("#pxNow").onclick = () => { post("button", "Pixel refresh now", "press"); $("#pxNow").textContent = "Running"; setTimeout(() => ($("#pxNow").textContent = "Run"), 600000); };
  $("#pawBtn").onclick = () => { $("#petPanel").hidden = false; showPaw(); };
  $("#petClose").onclick = () => { $("#petPanel").hidden = true; showPaw(); };
  requestAnimationFrame(drawPet);
  document.querySelectorAll("[data-pet]").forEach((b) => (b.onclick = () => {
    post("button", b.dataset.pet, "press");
    const k = { "Pet feed": 1, "Pet play": 2, "Pet cuddle": 3 }[b.dataset.pet];
    if (k) { petLocal = k; petLocalUntil = Date.now() + 4000; }
  }));
  $("#petEgg").onclick = () => {
    if (!confirm("Start over with a new egg? Your current pet leaves for good.")) return;
    post("button", "Pet new egg", "press");
    $("#petNote").textContent = "A new egg! It hatches in about 10 minutes, into a random pet.";
  };
  $("#pomoGo").onclick = () => post("button", "Pomodoro start or pause", "press");
  $("#pomoReset").onclick = () => post("button", "Pomodoro reset", "press");
  $("#updGo").onclick = () => {
    post("button", "Install update", "press");  // the screen restarts into update mode and does the rest itself
    $("#updGo").disabled = true;
    $("#updNote").textContent = "The screen restarts and updates by itself (about 2 minutes). This page refreshes when it's done.";
    localStorage.updFrom = $("#fwVer").textContent.slice(1);
    localStorage.updAt = Date.now();
    waitForUpdate(Date.now());
  };
  document.querySelectorAll("[data-txt]").forEach((b) => (b.onclick = (e) => {
    e.preventDefault();
    setText(b.dataset.txt, $("#" + b.dataset.in).value.trim());
  }));
  $("#remAdd").onclick = () => {
    const d = $("#remDate").value, w = $("#remWhat").value.replace(/;/g, ",").trim();
    if (!d || !w) return ($("#remNote").textContent = "Pick a date and write what it is.");
    const list = reminders();
    list.push([d.slice(5), w]);
    if (!saveReminders(list)) return ($("#remNote").textContent = "Too many: remove one first.");
    $("#remWhat").value = ""; $("#remNote").textContent = "";
  };
  $("#msgSend").onclick = () => setText("Message", $("#msg").value.trim());
  $("#msgClear").onclick = (e) => { e.preventDefault(); $("#msg").value = ""; setText("Message", ""); };
  $("#wcAdd").onclick = async () => {
    const q = $("#wcCity").value.trim(), list = world();
    if (!q) return;
    if (list.length >= 3) return ($("#wcNote").textContent = "3 cities at most: remove one first.");
    try {
      const j = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(q)}`)).json();
      const c = j.results && j.results[0];
      if (!c) return ($("#wcNote").textContent = `Couldn't find "${q}".`);
      list.push([c.name.slice(0, 15).replace(/[|;]/g, " "), c.latitude.toFixed(2), c.longitude.toFixed(2)]);
      saveWorld(list);
      $("#wcCity").value = ""; $("#wcNote").textContent = `Added ${c.name}, ${c.country || ""}.`;
    } catch (e) { $("#wcNote").textContent = "No internet on this device/browser?"; }
  };
  $("#holAdd").onclick = async () => {
    const cc = $("#holCC").value.trim().toUpperCase(), y = new Date().getFullYear();
    if (!/^[A-Z]{2}$/.test(cc)) return ($("#remNote").textContent = "Type a two-letter country code.");
    try {
      const r = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${y}/${cc}`);
      if (!r.ok) return ($("#remNote").textContent = `No holiday list for ${cc}.`);
      const list = reminders(), have = new Set(list.map(([d, w]) => `${d} ${w}`));
      let added = 0, full = false;
      for (const h of await r.json()) {
        const item = [h.date.slice(5), h.name.replace(/;/g, ",")];
        if (!h.global || have.has(item.join(" "))) continue;
        list.push(item);
        if (list.map(([d, w]) => `${d} ${w}`).join("; ").length > 250) { list.pop(); full = true; break; }
        have.add(item.join(" ")); added++;
      }
      saveReminders(list);
      $("#remNote").textContent = `Added ${added} holidays${full ? " (list full: the rest didn't fit)" : ""}.`;
    } catch (e) { $("#remNote").textContent = "No internet on this device/browser?"; }
  };
  $("#bkSave").onclick = () => {
    const keep = Object.entries(S).filter(([k]) => /^(switch|number|select|text|datetime)\//.test(k)).map(([k, v]) => [k, v.state]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ rippedtv: 1, settings: Object.fromEntries(keep) }, null, 1)], { type: "application/json" }));
    a.download = `rippedtv-settings-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  $("#bkLoad").onclick = () => $("#bkFile").click();
  $("#bkFile").onchange = async () => {
    try {
      const j = JSON.parse(await $("#bkFile").files[0].text());
      if (!j.settings) throw 0;
      let n = 0;
      for (const [k, v] of Object.entries(j.settings)) {
        const [dom, ...rest] = k.split("/"), name = rest.join("/");
        if (dom === "switch") await setSw(name, v === "ON");
        else if (dom === "number") await setNum(name, parseFloat(v));
        else if (dom === "select") await post("select", name, "set", { option: v });
        else if (dom === "text") await setText(name, v);
        else if (dom === "datetime" && v) await post("datetime", name, "set", { value: v });
        else continue;
        n++;
        await new Promise((ok) => setTimeout(ok, 150));  // one at a time: the screen has little RAM
      }
      $("#bkNote").textContent = `Loaded ${n} settings.`;
    } catch (e) { $("#bkNote").textContent = "That isn't a rippedtv settings file."; }
  };
  $("#citySave").onclick = () => setText("City (weather + time)", $("#city").value.trim());

  // countdown
  const pad = (n) => String(n).padStart(2, "0");
  $("#cdNY").onclick = () => {
    $("#cdName").value = "New Year";
    $("#cdDate").value = `${new Date().getFullYear() + 1}-01-01`;
    $("#cdSave").click();
  };
  $("#cdBday").onclick = () => {
    $("#cdName").value = $("#cdName").value || "Birthday";
    const y = document.querySelector('[data-sw="Countdown yearly"]');
    if (!y.checked) { y.checked = true; setSw("Countdown yearly", true); }
    $("#cdDate").focus();
    $("#cdStatus").textContent = "Pick the date, then Save.";
  };
  $("#cdSave").onclick = async () => {
    const d = $("#cdDate").value;
    if (!d) return ($("#cdStatus").textContent = "Pick a date first.");
    await setText("Countdown name", $("#cdName").value.trim());
    await post("datetime", "Countdown until", "set", { value: `${d} 00:00:00` });
    await setSw("Show countdown", true);
    $("#cdStatus").textContent = "Saved.";
  };
  $("#cdOff").onclick = () => setSw("Show countdown", false);
}

function cdStatus() {
  const v = val("datetime/Countdown until") || "";
  if (!/^\d{4}-\d\d-\d\d/.test(v) || v.startsWith("0-") || v.startsWith("0000")) return "Not set yet.";
  let t = new Date(v.slice(0, 10) + "T00:00:00");
  if (val("switch/Countdown yearly") === "ON") while (t.getTime() + 864e5 <= Date.now()) t.setFullYear(t.getFullYear() + 1);
  const days = Math.ceil((t - Date.now()) / 864e5);
  if (days <= 0) return days > -1 ? "It's today!" : "Already passed.";
  return `${days} day${days == 1 ? "" : "s"} to go (${t.toDateString()}).` +
    (val("switch/Show countdown") === "ON" ? "" : " Hidden: turn on Countdown in Screens.");
}

function update(id) {
  const st = val(id), [dom, name] = [id.slice(0, id.indexOf("/")), id.slice(id.indexOf("/") + 1)];
  if (dom === "switch") {
    const i = document.querySelector(`[data-sw="${name}"]`);
    if (i) i.checked = st === "ON";
    if (name === "Night mode") $("#night").style.display = st === "ON" ? "" : "none";
    if (name === "Night from sunset to sunrise") $("#nightHours").style.display = st === "ON" ? "none" : "";
  } else if (dom === "number") {
    const i = document.querySelector(`[data-num="${name}"]`), s = document.querySelector(`[data-hour="${name}"]`);
    if (i && document.activeElement !== i) { i.value = parseFloat(st); i.oninput(); }
    if (s) s.value = parseInt(st);
  } else if (dom === "select" && name === "Clock face") {
    document.querySelectorAll("[data-face]").forEach((f) => f.classList.toggle("on", f.dataset.face === st));
    const i = FACES.findIndex(([n]) => n === st);
    $("#faceNow").textContent = st;
    $("#faceWhat").textContent = i < 0 ? "" : FACES[i][1];
    if (i >= 0) $("#tvPic").src = `/gallery/pv?v=5&i=${i}&n=${encodeURIComponent(st)}`;
    $("#picHint").hidden = st !== "Picture";
    showStyle();
    showPaw();
    $("#pomoRow").style.display = st === "Pomodoro" ? "" : "none";
  } else if (dom === "select" && Object.values(STYLES).some(([n]) => n === name)) {
    showStyle();
  } else if (dom === "select" && name === "Accent colour") {
    document.querySelectorAll("[data-acc]").forEach((b) => b.classList.toggle("on", b.dataset.acc === st));
  } else if (dom === "select") {
    const s = document.querySelector(`[data-select="${name}"]`);
    if (s) s.value = st;
  } else if (dom === "sensor" && name.startsWith("Pet ")) {
    const b = $("#pet_" + name.slice(4)), v = parseFloat(st) || 0;
    if (b) { b.style.width = v + "%"; b.style.background = v < 20 ? "#e0442a" : ""; }
  } else if (dom === "text" && name === "Page order") {
    showOrder();
  } else if (dom === "text") {
    const i = name === "Countdown name" ? $("#cdName") : name.startsWith("City") ? $("#city")
      : name === "Stocks" ? $("#stocks") : name === "Currency" ? $("#cur") : name === "Pet name" ? $("#petName") : null;
    if (name === "Reminders") showReminders();
    if (name === "World clocks") showWorld();
    if (name === "Message" && document.activeElement !== $("#msg")) $("#msg").value = st;
    if (i && document.activeElement !== i) i.value = st;
  } else if (dom === "text_sensor" && name === "Firmware version") {
    $("#fwVer").textContent = "v" + st;
    checkGitHub(st);
  } else if (dom === "text_sensor" && name === "Last update") {
    $("#updLog").textContent = st ? "Last update: " + st : "";
  } else if (dom === "text_sensor" && name === "Weather location") {
    $("#place").textContent = st || "-";
  } else if (dom === "update") {
    const d = S[id], busy = st === "INSTALLING";
    const avail = st === "UPDATE AVAILABLE" && newer(d.value, d.current_version);  // never offer a downgrade
    if (!avail && !busy && ghNew) return;  // the screen's own check can fail (low memory); the browser's found one
    $("#upd").style.display = avail || busy ? "" : "none";
    if (avail || busy) $("#updTitle").textContent = `Update to v${d.value}`;
    if (avail) $("#updNote").textContent = d.summary || "A new version is on GitHub.";
    if (busy) { $("#updGo").disabled = true; $("#updNote").textContent = "Installing… don't unplug the screen."; }
  } else if (dom === "datetime") {
    if (/^\d{4}-\d\d-\d\d/.test(st) && document.activeElement !== $("#cdDate")) $("#cdDate").value = st.slice(0, 10);
  }
  if (id.includes("ountdown")) $("#cdStatus").textContent = cdStatus();
}

// The screen checks GitHub itself, but that HTTPS check can run out of memory on the C2. So the browser checks too
// (GitHub's API allows it) and shows Install; Install restarts the screen into update mode, which has the memory.
let ghNew = null, ghAsked = false;
async function checkGitHub(cur) {
  if (ghAsked || !cur) return;
  ghAsked = true;
  try {
    const r = await (await fetch("https://api.github.com/repos/ddddaaaattttoooo/rippedtv/releases/latest")).json();
    const v = (r.tag_name || "").replace(/^v/, "");
    if (!newer(v, cur)) return;
    ghNew = v;
    if ($("#updGo").disabled) return;  // already installing
    $("#upd").style.display = "";
    $("#updTitle").textContent = `Update to v${v}`;
    $("#updNote").textContent = "A new version is on GitHub.";
  } catch (e) {}  // offline or rate-limited: the screen's own check still runs
}

// after "Install update": poll until the screen runs a new version or logs a failure, then reload
async function waitForUpdate(t0) {
  const get = (n) => fetch(`/text_sensor/${encodeURIComponent(n)}`, { cache: "no-store" }).then((r) => r.json()).then((j) => j.state);
  // few requests: each one costs the screen RAM it needs for the download
  const step = (n) => document.querySelectorAll("#updSteps i").forEach((e, k) => (e.className = k < n ? "on" : ""));
  $("#updSteps").style.display = "";
  step(1);  // restarting
  await new Promise((ok) => setTimeout(ok, 20000));
  step(2);  // updating
  $("#updBar").style.display = "block";
  for (;;) {
    await new Promise((ok) => setTimeout(ok, 3000));
    try {  // live progress (update mode only; normal firmware answers 404)
      const r = await fetch("/upd", { cache: "no-store" });
      if (r.ok) {
        const [p, st] = (await r.text()).split(" ");
        $("#updStep2").textContent = st === "downloading" ? `Downloading ${Math.max(0, p)}%` : st[0].toUpperCase() + st.slice(1);
        $("#updBar b").style.width = Math.max(0, p) + "%";
        if (st !== "failed" && st !== "installed") continue;  // still busy: keep watching
      }
    } catch (e) {}
    try {
      const v = await get("Firmware version");
      const log = v !== localStorage.updFrom ? "" : await get("Last update").catch(() => "");
      if (v !== localStorage.updFrom || /gave up|try 3/.test(log) || Date.now() - t0 > 420000) { step(3); return location.reload(); }
    } catch (e) {}  // busy or restarting
  }
}
// on the reload: say whether it worked
function updateResult() {
  const from = localStorage.updFrom, v = val("text_sensor/Firmware version");
  if (!from || v === undefined) return;
  const at = +localStorage.updAt || 0;  // reloaded mid-install: keep waiting instead of judging too early
  if (v === from && Date.now() - at < 420000 && !/gave up|try 3/.test(val("text_sensor/Last update") || "")) {
    $("#upd").style.display = ""; $("#updGo").disabled = true;
    return waitForUpdate(at);
  }
  delete localStorage.updFrom;
  const ok = v !== from, d = document.createElement("div");
  d.style.cssText = "position:fixed;inset:0;background:#000a;display:flex;align-items:center;justify-content:center;z-index:9";
  d.innerHTML = `<div class=card style="max-width:340px;text-align:center"><h1 style="margin-bottom:8px">${ok ? "Update installed" : "Update failed"}</h1>
    <p style="color:var(--d);margin:0 0 16px">${ok ? `Now on v${v}.` : `Still on v${v}. ${val("text_sensor/Last update") || ""}`}</p><button class=btn>OK</button></div>`;
  d.querySelector("button").onclick = () => d.remove();
  document.body.append(d);
}

document.addEventListener("DOMContentLoaded", () => {
  render();
  setTimeout(updateResult, 2500);  // states arrive over /events first
  const es = new EventSource("/events");
  es.addEventListener("state", (e) => {
    const d = JSON.parse(e.data);
    S[d.id] = Object.assign(S[d.id] || {}, d);  // state events drop the detail fields
    update(d.id);
  });
});
