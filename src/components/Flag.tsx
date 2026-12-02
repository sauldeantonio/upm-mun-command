export default function Flag({ code, size = 36 }: { code: string; size?: number }) {
  return (
    <img
      src={`https://flagcdn.com/w80/${code}.png`}
      alt=""
      width={size}
      height={size}
      style={{ borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
    />
  );
}