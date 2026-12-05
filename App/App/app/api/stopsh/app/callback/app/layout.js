export const metadata = {
  title: "Sugar Mummy Abroad Connect",
  description: "Subscription payment website"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{
        margin: 0,
        background: "#f5f5f5",
        fontFamily: "Arial, sans-serif"
      }}>
        {children}
      </body>
    </html>
  );
}
