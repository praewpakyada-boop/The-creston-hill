export const IMG = {
  hero:
    "https://images.unsplash.com/photo-1604223190546-a43e4c7f29d7?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzl8MHwxfHNlYXJjaHwxfHxtb3VudGFpbiUyMGdvbGRlbiUyMG1vcm5pbmclMjBzdW5saWdodHxlbnwwfHx8fDE3ODc1Mzg1Njd8MA&ixlib=rb-4.1.0&q=85",
  typeA:
    "https://images.unsplash.com/photo-1761158494764-bbf2a2e2a70d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzl8MHwxfHNlYXJjaHwzfHxsdXh1cnklMjBtb2Rlcm4lMjBmb3Jlc3QlMjB2aWxsYSUyMGV4dGVyaW9yfGVufDB8fHx8MTc4NzUzODU2N3ww&ixlib=rb-4.1.0&q=85",
  typeB:
    "https://images.unsplash.com/photo-1644620630296-29cba85e7a19?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzl8MHwxfHNlYXJjaHw0fHxsdXh1cnklMjBtb2Rlcm4lMjBmb3Jlc3QlMjB2aWxsYSUyMGV4dGVyaW9yfGVufDB8fHx8MTc4NzUzODU2N3ww&ixlib=rb-4.1.0&q=85",
  typeC:
    "https://images.unsplash.com/photo-1782795799287-a3ca32de0d72?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2ODh8MHwxfHNlYXJjaHwzfHxsdXh1cnklMjBsaXZpbmclMjByb29tJTIwbmF0dXJlJTIwdmlld3xlbnwwfHx8fDE3ODc1Mzg1Njd8MA&ixlib=rb-4.1.0&q=85",
  typeD:
    "https://images.unsplash.com/photo-1758565811178-6341e9999f48?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2ODh8MHwxfHNlYXJjaHw0fHxsdXh1cnklMjBsaXZpbmclMjByb29tJTIwbmF0dXJlJTIwdmlld3xlbnwwfHx8fDE3ODc1Mzg1Njd8MA&ixlib=rb-4.1.0&q=85",
  spa:
    "https://images.pexels.com/photos/31090083/pexels-photo-31090083.jpeg?auto=compress&cs=tinysrgb&w=1600",
  road:
    "https://images.pexels.com/photos/9920936/pexels-photo-9920936.jpeg?auto=compress&cs=tinysrgb&w=1600",
};

export const withW = (url, w) =>
  url.includes("images.unsplash.com") ? `${url}&w=${w}` : url;
