import ServerIcon from "@/icons/ServerIcon";
import ClientIcon from "@/icons/ClientIcon";

export default function Page() {
  return (
    <div className="flex flex-wrap gap-4">
      <ServerIcon
        variant="monocolor"
        name="arrow"
        className="size-40 stroke-black"
        title="Next"
      />
      <ServerIcon
        variant="monocolor"
        name="chat"
        className="size-40 stroke-0 stroke-black"
        title="Next"
      />
      <ServerIcon
        variant="monocolor"
        name="cloud"
        className="size-40 fill-white stroke-black"
        title="Next"
      />
      <ServerIcon
        variant="monocolor"
        name="git"
        className="size-40"
        title="Next"
      />
      <ServerIcon
        variant="monocolor"
        name="home"
        className="size-40"
        title="Next"
      />
      <ServerIcon
        variant="monocolor"
        name="letter"
        className="size-40"
        title="Next"
      />
      <ServerIcon
        variant="monocolor"
        name="menu"
        className="size-40 stroke-black"
        title="Next"
      />
      <ServerIcon
        variant="monocolor"
        name="react"
        className="size-40"
        title="Next"
      />
      <ServerIcon
        variant="multicolor"
        name="js"
        className="size-40"
        title="Next"
      />
      <ServerIcon
        variant="multicolor"
        name="postgress"
        className="size-40"
        title="Next"
      />
      <ServerIcon
        variant="multicolor"
        name="python"
        className="size-40"
        title="Next"
      />
      <ServerIcon
        variant="multicolor"
        name="ruby"
        className="size-40"
        title="Next"
      />
      <ServerIcon
        variant="illustration"
        name="bag"
        className="size-40"
        title="Next"
      />
      <ServerIcon
        variant="illustration"
        name="card"
        className="size-40"
        title="Next"
      />
      <ServerIcon
        variant="illustration"
        name="folder"
        className="size-40"
        title="Next"
      />
      <ServerIcon
        variant="illustration"
        name="paper"
        className="size-40"
        title="Next"
      />
      <ServerIcon
        variant="illustration"
        name="point"
        className="size-40"
        title="Next"
      />
      <ServerIcon
        variant="illustration"
        name="support"
        className="size-40"
        title="Next"
      />
      <div className="flex bg-red-100">
        <ServerIcon
          variant="duotone"
          name="download"
          className="size-40"
          title="Next"
        />
      </div>
      <div className="flex bg-red-100">
        <ServerIcon
          variant="duotone"
          name="file"
          className="size-40"
          title="Next"
        />
      </div>

      <ClientIcon
        variant="monocolor"
        name="arrow"
        className="size-40 stroke-red-400"
      />
    </div>
  );
}
